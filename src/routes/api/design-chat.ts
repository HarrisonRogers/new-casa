import { createFileRoute } from '@tanstack/react-router';
import { createServerOnlyFn } from '@tanstack/react-start';
import { auth } from '@clerk/tanstack-react-start/server';
import { createAgentUIStreamResponse } from 'ai';
import { z } from 'zod';

import { defaultCountry, supportedCountries } from '../../../shared/countries';
import {
  maximumAverageRoomBudget,
  minimumAverageRoomBudget,
} from '@/features/onboarding/onboardingOptions';

const maxRoomImageBytes = 12 * 1024 * 1024;
const maxRoomImageDataUrlLength = Math.ceil((maxRoomImageBytes * 4) / 3) + 512;
const maxRequestBytes = 20 * 1024 * 1024;
const designSaveTokenLifetimeSeconds = 10 * 60;
const allowedRoomImageMediaTypes = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

const designChatRequestSchema = z.object({
  messages: z.array(z.unknown()).min(1).max(100),
  budget: z
    .number()
    .min(minimumAverageRoomBudget)
    .max(maximumAverageRoomBudget),
  region: z.enum(supportedCountries).optional(),
  styleName: z.string().trim().min(1).max(100).optional(),
  saveKey: z.string().trim().min(1).max(128),
});

type UserMessageLike = {
  role: 'user';
  parts: unknown[];
};

type UiMessageLike = {
  role: 'user' | 'assistant';
  parts: unknown[];
};

type TextPartLike = {
  type: 'text';
  text: string;
};

type ImagePartLike = {
  type: 'file';
  url: string;
  mediaType: (typeof allowedRoomImageMediaTypes)[number];
};

const loadDesignAgentFactory = createServerOnlyFn(async () => {
  const { createDesignAgent } =
    await import('@/features/design-chat/agents/designAgent');

  return createDesignAgent;
});

export const Route = createFileRoute('/api/design-chat')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (
          process.env.NODE_ENV === 'production' &&
          process.env.ENABLE_DESIGN_CHAT !== 'true'
        ) {
          return errorResponse('Not found.', 404);
        }

        const { getToken, userId } = await auth();

        if (!userId) {
          return errorResponse('Authentication is required.', 401);
        }

        if (!process.env.AI_GATEWAY_API_KEY && process.env.VERCEL !== '1') {
          return errorResponse(
            'AI_GATEWAY_API_KEY is missing. Add it to your local environment before using the design tools; Vercel deployments may use OIDC instead.',
            500,
          );
        }

        const contentLengthHeader = request.headers.get('content-length');
        const contentLength =
          contentLengthHeader === null
            ? undefined
            : Number(contentLengthHeader);

        if (
          contentLength !== undefined &&
          (!Number.isFinite(contentLength) ||
            contentLength < 0 ||
            contentLength > maxRequestBytes)
        ) {
          return errorResponse('The design request is too large.', 413);
        }

        const requestBodyResult = await readJsonWithLimit(
          request,
          maxRequestBytes,
        );

        if (requestBodyResult.status === 'too-large') {
          return errorResponse('The design request is too large.', 413);
        }

        if (requestBodyResult.status === 'invalid') {
          return errorResponse('The design request was not valid JSON.', 400);
        }

        const parsedRequest = designChatRequestSchema.safeParse(
          requestBodyResult.value,
        );

        if (!parsedRequest.success) {
          return errorResponse(
            'The design request did not contain valid messages or design settings.',
            400,
          );
        }

        const {
          messages: untrustedMessages,
          budget,
          region,
          styleName,
          saveKey,
        } = parsedRequest.data;
        const validMessages = untrustedMessages.filter(isUiMessageLike);

        if (validMessages.length !== untrustedMessages.length) {
          return errorResponse(
            'The design request contained an invalid chat message.',
            400,
          );
        }

        const messages = validMessages.filter(isUserMessageLike);
        const latestUserMessage = messages.at(-1);
        const latestBrief =
          latestUserMessage?.parts
            .filter(isTextPartLike)
            .map((part) => part.text)
            .join('\n')
            .trim() ?? '';
        const latestRoomImage = messages
          .flatMap((message) => message.parts)
          .reverse()
          .find(isAllowedRoomImagePart);

        if (!latestBrief || latestBrief.length > 4000 || !latestRoomImage) {
          return errorResponse(
            'A valid room image and a written design brief are required.',
            400,
          );
        }

        const createDesignAgent = await loadDesignAgentFactory();
        const selectedRegion = region ?? defaultCountry;
        const designAgent = createDesignAgent(
          request.signal,
          async (result) => {
            // Mint this bearer token only when the design is ready to save.
            // Ten minutes covers the image upload while limiting replay time.
            const authToken = await getToken({
              expiresInSeconds: designSaveTokenLifetimeSeconds,
            });

            if (!authToken) {
              throw new Error(
                'Authentication expired before the completed design could be saved.',
              );
            }

            const { saveCompletedDesign } =
              await import('@/features/design-chat/persistence/saveCompletedDesign');

            await saveCompletedDesign({
              ...result,
              authToken,
              brief: latestBrief,
              originalImageBase64: getImageBase64(latestRoomImage),
              originalImageMediaType: latestRoomImage.mediaType,
              region: selectedRegion,
              saveKey,
              styleName: styleName ?? null,
            });
          },
        );

        return createAgentUIStreamResponse({
          agent: designAgent,
          uiMessages: messages,
          options: {
            roomImageUrl: latestRoomImage.url,
            roomImageMediaType: latestRoomImage.mediaType,
            brief: latestBrief,
            region: selectedRegion,
            budget,
            styleName: styleName ?? null,
          },
          abortSignal: request.signal,
          onError: (error) =>
            error instanceof Error
              ? error.message
              : 'The room design workflow failed.',
        });
      },
    },
  },
});

function isUserMessageLike(value: unknown): value is UserMessageLike {
  return (
    typeof value === 'object' &&
    value !== null &&
    'role' in value &&
    value.role === 'user' &&
    'parts' in value &&
    Array.isArray(value.parts)
  );
}

function isUiMessageLike(value: unknown): value is UiMessageLike {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('role' in value) ||
    !['user', 'assistant'].includes(String(value.role)) ||
    !('parts' in value) ||
    !Array.isArray(value.parts)
  ) {
    return false;
  }

  return value.parts.every(
    (part) =>
      typeof part === 'object' &&
      part !== null &&
      'type' in part &&
      typeof part.type === 'string',
  );
}

function isTextPartLike(value: unknown): value is TextPartLike {
  return (
    typeof value === 'object' &&
    value !== null &&
    'type' in value &&
    value.type === 'text' &&
    'text' in value &&
    typeof value.text === 'string'
  );
}

function isAllowedRoomImagePart(value: unknown): value is ImagePartLike {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('type' in value) ||
    value.type !== 'file' ||
    !('url' in value) ||
    typeof value.url !== 'string' ||
    !('mediaType' in value) ||
    typeof value.mediaType !== 'string'
  ) {
    return false;
  }

  const mediaType = value.mediaType;

  return (
    allowedRoomImageMediaTypes.some((allowed) => allowed === mediaType) &&
    value.url.startsWith(`data:${mediaType};base64,`) &&
    value.url.length <= maxRoomImageDataUrlLength
  );
}

function getImageBase64(image: ImagePartLike) {
  return image.url.slice(`data:${image.mediaType};base64,`.length);
}

function errorResponse(message: string, status: number) {
  return new Response(message, {
    status,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}

async function readJsonWithLimit(
  request: Request,
  maxBytes: number,
): Promise<
  | { status: 'ok'; value: unknown }
  | { status: 'invalid' }
  | { status: 'too-large' }
> {
  if (!request.body) {
    return { status: 'invalid' };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    let readResult = await reader.read();

    while (!readResult.done) {
      totalBytes += readResult.value.byteLength;

      if (totalBytes > maxBytes) {
        await reader.cancel();
        return { status: 'too-large' };
      }

      chunks.push(readResult.value);
      readResult = await reader.read();
    }
  } catch {
    return { status: 'invalid' };
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;

  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    return {
      status: 'ok',
      value: JSON.parse(new TextDecoder().decode(bytes)),
    };
  } catch {
    return { status: 'invalid' };
  }
}
