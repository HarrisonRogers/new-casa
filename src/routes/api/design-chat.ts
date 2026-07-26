import { createFileRoute } from '@tanstack/react-router';
import { createAgentUIStreamResponse } from 'ai';
import { z } from 'zod';

import { designAgent } from '@/features/design-chat/agents/designAgent';

const maxRoomImageBytes = 12 * 1024 * 1024;
const maxRoomImageDataUrlLength = Math.ceil((maxRoomImageBytes * 4) / 3) + 512;
const maxRequestBytes = 20 * 1024 * 1024;
const allowedRoomImageMediaTypes = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

const designChatRequestSchema = z.object({
  messages: z.array(z.unknown()).min(1).max(100),
  budget: z.number().positive().max(1_000_000).optional(),
  region: z.string().trim().min(1).max(100).optional(),
  styleName: z.string().trim().min(1).max(100).optional(),
});

type UserMessageLike = {
  role: 'user';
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

export const Route = createFileRoute('/api/design-chat')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!process.env.OPENAI_API_KEY) {
          return errorResponse(
            'OPENAI_API_KEY is missing. Add it to your local environment before using the design tools.',
            500,
          );
        }

        const contentLength = Number(request.headers.get('content-length'));

        if (Number.isFinite(contentLength) && contentLength > maxRequestBytes) {
          return errorResponse('The design request is too large.', 413);
        }

        let requestBody: unknown;

        try {
          requestBody = await request.json();
        } catch {
          return errorResponse('The design request was not valid JSON.', 400);
        }

        const parsedRequest = designChatRequestSchema.safeParse(requestBody);

        if (!parsedRequest.success) {
          return errorResponse(
            'The design request did not contain valid messages or design settings.',
            400,
          );
        }

        const { messages, budget, region, styleName } = parsedRequest.data;
        const userMessages = messages.filter(isUserMessageLike);
        const latestUserMessage = userMessages.at(-1);
        const latestBrief =
          latestUserMessage?.parts
            .filter(isTextPartLike)
            .map((part) => part.text)
            .join('\n')
            .trim() ?? '';
        const latestRoomImage = userMessages
          .flatMap((message) => message.parts)
          .reverse()
          .find(isAllowedRoomImagePart);

        if (!latestBrief || latestBrief.length > 4000 || !latestRoomImage) {
          return errorResponse(
            'A valid dorm-room image and a written design brief are required.',
            400,
          );
        }

        return createAgentUIStreamResponse({
          agent: designAgent,
          uiMessages: messages,
          options: {
            roomImageUrl: latestRoomImage.url,
            roomImageMediaType: latestRoomImage.mediaType,
            brief: latestBrief,
            region: region ?? 'New Zealand',
            budget: budget ?? 1200,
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

function errorResponse(message: string, status: number) {
  return new Response(message, {
    status,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}
