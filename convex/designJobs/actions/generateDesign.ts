'use node';

import { generateImage, generateText, Output } from 'ai';
import { v } from 'convex/values';
import { z } from 'zod';

import { boundedText } from '../../../shared/boundedText';
import { internal } from '../../_generated/api';
import { type Id } from '../../_generated/dataModel';
import { internalAction } from '../../_generated/server';
import {
  getCoordinatorConfiguration,
  getRoomRenderingModel,
  requireAiGatewayApiKey,
} from '../functions/designAiConfiguration';
import { formatBudget } from '../functions/formatBudget';

const maximumGeneratedImageBytes = 12 * 1024 * 1024;
const failureMessage =
  'We could not complete this design. Your room photo is saved, so you can try again.';
const generatedImageOptions = {
  quality: 'medium',
  outputFormat: 'jpeg',
  outputCompression: 88,
} as const;
const projectMetadataSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .describe(
      'A distinctive 3–7 word project title derived from the design brief, not copied from it.',
    ),
  summary: z
    .string()
    .trim()
    .min(1)
    .max(600)
    .describe(
      'A concise 1–2 sentence summary that paraphrases the intended room transformation.',
    ),
});

export const generate = internalAction({
  args: {
    designJobId: v.id('designJobs'),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    let finalImageStorageId: Id<'_storage'> | undefined;

    try {
      const input = await ctx.runQuery(
        internal.designJobs.queries.getGenerationInput.get,
        args,
      );

      if (input.status !== 'running') {
        return null;
      }

      requireAiGatewayApiKey();
      const originalImage = await ctx.storage.get(input.originalImageStorageId);

      if (!originalImage) {
        throw new Error('The original room image is no longer available');
      }

      const metadataConfiguration = getCoordinatorConfiguration();
      const metadataResult = await generateText({
        model: metadataConfiguration.model,
        providerOptions: metadataConfiguration.providerOptions,
        maxOutputTokens: 500,
        output: Output.object({
          schema: projectMetadataSchema,
          name: 'designProjectMetadata',
        }),
        prompt: `Create saved-project metadata for this interior design request.

Design brief:
${input.brief}

Requirements:
- The title must be 3–7 words, specific to this project, and suitable for a saved design card.
- Do not copy the brief or use a generic title such as "Room Redesign".
- The summary must be 1–2 concise sentences that paraphrase the desired look, mood, and practical priorities.
- Do not invent room details or products.`,
      });
      const styleDirection = input.styleName
        ? `Style direction: ${input.styleName}.`
        : '';
      const formattedBudget = formatBudget(input.region, input.budget);
      const imagePrompt = `Edit the user's room photo to match their request.

User request:
${input.brief}

${styleDirection}

Budget: ${formattedBudget} total for this room redesign.
Design the room so furniture, finishes, and accessories look realistically achievable at this spend. Match material quality, furniture completeness, and decorative density to the budget. A lower budget should look simpler and more affordable, not sparse or unfinished. A higher budget can look more refined. Do not add luxury pieces that would clearly exceed this budget, and do not make the room look more expensive than this amount can support.

Hard requirements:
- Preserve the original camera position, perspective, walls, ceiling, floor, doors, windows, built-ins, and natural lighting direction.
- Do not add extra windows or enlarge the room.
- Make the result photorealistic.
- Do not add text labels, arrows, watermarks, or a moodboard layout.`;
      const imageResult = await generateImage({
        model: getRoomRenderingModel(),
        prompt: {
          text: imagePrompt,
          images: [new Uint8Array(await originalImage.arrayBuffer())],
        },
        size: '1536x1024',
        providerOptions: {
          openai: generatedImageOptions,
        },
        maxRetries: 0,
      });
      const finalImageMediaType = requireSupportedImageMediaType(
        imageResult.image.mediaType,
      );
      const imageBytes = Buffer.from(imageResult.image.base64, 'base64');

      if (
        imageBytes.byteLength === 0 ||
        imageBytes.byteLength > maximumGeneratedImageBytes ||
        !matchesImageMediaType(imageBytes, finalImageMediaType)
      ) {
        throw new Error('The generated room image was invalid');
      }

      const imageBuffer = new ArrayBuffer(imageBytes.byteLength);
      new Uint8Array(imageBuffer).set(imageBytes);
      finalImageStorageId = await ctx.storage.store(
        new Blob([imageBuffer], { type: finalImageMediaType }),
      );

      await ctx.runMutation(
        internal.designJobs.mutations.finishDesignJob.finish,
        {
          designJobId: args.designJobId,
          result: {
            kind: 'success',
            title: metadataResult.output.title,
            summary: metadataResult.output.summary,
            finalImageStorageId,
            finalImageMediaType,
            imageAlt: input.styleName
              ? `Redesigned room in a ${input.styleName} direction`
              : 'Redesigned room',
            warnings: imageResult.warnings
              .slice(0, 20)
              .map((warning) =>
                boundedText(
                  warning.type === 'unsupported'
                    ? `${warning.feature}: ${warning.details ?? 'not supported'}`
                    : warning.type,
                  1_000,
                ),
              ),
          },
        },
      );
    } catch (error) {
      console.error('Design generation failed', error);
      await ctx.runMutation(
        internal.designJobs.mutations.finishDesignJob.finish,
        {
          designJobId: args.designJobId,
          result: finalImageStorageId
            ? {
                kind: 'failed',
                errorMessage: failureMessage,
                finalImageStorageId,
              }
            : {
                kind: 'failed',
                errorMessage: failureMessage,
              },
        },
      );
    }

    return null;
  },
});

function requireSupportedImageMediaType(mediaType: string) {
  if (
    mediaType !== 'image/jpeg' &&
    mediaType !== 'image/png' &&
    mediaType !== 'image/webp'
  ) {
    throw new Error('The generated image format is not supported');
  }

  return mediaType;
}

function matchesImageMediaType(
  bytes: Uint8Array,
  mediaType: 'image/jpeg' | 'image/png' | 'image/webp',
) {
  if (mediaType === 'image/jpeg') {
    return (
      bytes.length >= 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff
    );
  }

  if (mediaType === 'image/png') {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  return (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' &&
    String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP'
  );
}
