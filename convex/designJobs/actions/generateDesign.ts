'use node';

import { generateImage, generateText, Output } from 'ai';
import { v } from 'convex/values';
import { z } from 'zod';

import { boundedText } from '../../../shared/boundedText';
import { countryOptions } from '../../../shared/countries';
import { internal } from '../../_generated/api';
import type { Id } from '../../_generated/dataModel';
import { internalAction } from '../../_generated/server';
import {
  getCoordinatorConfiguration,
  getRoomRenderingModel,
  requireAiGatewayApiKey,
} from '../functions/designAiConfiguration';
import { formatBudget } from '../functions/formatBudget';
import { validateRoomPhotoBytes } from '../functions/roomPhotoValidation';

const maximumGeneratedImageBytes = 12 * 1024 * 1024;
const failureMessage =
  'We could not complete this design. Your room photo is saved, so you can try again.';
const generatedImageOptions = {
  quality: 'medium',
  outputFormat: 'jpeg',
  outputCompression: 88,
} as const;
const designAnalysisSchema = z.object({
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
  estimatedTotal: z
    .number()
    .int()
    .positive()
    .max(1_000_000_000)
    .describe(
      'A single whole-number estimate for recreating the visible design in the requested local currency.',
    ),
});

type SupportedImageMediaType = 'image/jpeg' | 'image/png' | 'image/webp';

function requireSupportedImageMediaType(
  mediaType: string,
): SupportedImageMediaType {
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
  mediaType: SupportedImageMediaType,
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

function getInvalidRoomPhotoMessage(
  reasonCode:
    | 'notInterior'
    | 'insufficientRoomView'
    | 'imageQualityTooLow'
    | 'notSingleRoomPhoto',
) {
  switch (reasonCode) {
    case 'notInterior':
      return 'This image does not appear to show an indoor room. Choose a room photo and try again.';
    case 'insufficientRoomView':
      return 'This photo does not show enough of the room to understand its layout. Choose a wider room photo and try again.';
    case 'imageQualityTooLow':
      return 'This room photo is too dark, blurry, or obstructed to redesign. Choose a clearer photo and try again.';
    case 'notSingleRoomPhoto':
      return 'Choose one room photo rather than a collage, screenshot, drawing, or floor plan.';
  }
}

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

      const originalImageMediaType = requireSupportedImageMediaType(
        originalImage.type,
      );
      const originalImageBytes = new Uint8Array(
        await originalImage.arrayBuffer(),
      );

      if (
        originalImageBytes.byteLength === 0 ||
        !matchesImageMediaType(originalImageBytes, originalImageMediaType)
      ) {
        await ctx.runMutation(
          internal.designJobs.mutations.finishDesignJob.finish,
          {
            designJobId: args.designJobId,
            result: {
              kind: 'failed',
              failureCode: 'invalidRoomPhoto',
              errorMessage:
                'The uploaded file is not a valid room image. Choose another photo and try again.',
            },
          },
        );

        return null;
      }

      const roomPhotoValidation = await validateRoomPhotoBytes({
        bytes: originalImageBytes,
        mediaType: originalImageMediaType,
      });

      if (!roomPhotoValidation.isValid) {
        await ctx.runMutation(
          internal.designJobs.mutations.finishDesignJob.finish,
          {
            designJobId: args.designJobId,
            result: {
              kind: 'failed',
              failureCode: 'invalidRoomPhoto',
              errorMessage: getInvalidRoomPhotoMessage(
                roomPhotoValidation.reasonCode,
              ),
            },
          },
        );

        return null;
      }

      const styleDirection = input.styleName
        ? `Style direction: ${input.styleName}.`
        : '';
      const formattedBudget = formatBudget(input.region, input.budget);
      const country = countryOptions.find(
        (option) => option.name === input.region,
      );

      if (!country) {
        throw new Error('The design region is not supported');
      }

      const imagePrompt = `Edit the user's original room photo to match their request.

User request:
${input.brief}

${styleDirection}

BUDGET CONSTRAINT — THIS IS MANDATORY:
DO NOT EXCEED THIS BUDGET: ${formattedBudget}.

Before rendering, internally decide which changes the budget can support. The combined typical retail cost in ${input.region} of every visible addition or replacement must be no more than ${formattedBudget}.
- If the full request cannot be achieved within ${formattedBudget}, scale back the scope before rendering. A simpler complete design is better than an over-budget design.
- Keep and reuse suitable furniture, surfaces, and fixtures already present in the original room whenever that preserves budget.
- Use attainable lower-to-mid-market furniture, lighting, textiles, decor, and finish materials.
- Do not add custom millwork, premium designer furniture, luxury stone, high-end fixtures, or excessive decor unless the total design still stays within ${formattedBudget}.
- Do not render any new item or finish unless it can realistically fit within the remaining budget alongside all other visible changes.
- The budget is a hard maximum, not a target or suggestion. Never design a room that would cost more than ${formattedBudget} to recreate.

Hard requirements:
- Preserve the original camera position, perspective, walls, ceiling, floor, doors, windows, built-ins, and natural lighting direction.
- Do not add extra windows or enlarge the room.
- Make the result photorealistic.
- Do not add text labels, arrows, watermarks, or a moodboard layout.`;
      const imageResult = await generateImage({
        model: getRoomRenderingModel(),
        prompt: {
          text: imagePrompt,
          images: [originalImageBytes],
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

      const analysisConfiguration = getCoordinatorConfiguration();
      const analysisResult = await generateText({
        model: analysisConfiguration.model,
        providerOptions: analysisConfiguration.providerOptions,
        maxOutputTokens: 700,
        output: Output.object({
          schema: designAnalysisSchema,
          name: 'designAnalysis',
        }),
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: `Compare the original room with the generated design and return saved-project metadata plus a realistic estimate for recreating only the visible changes.

The attached files are, in order:
1. The original room before redesign.
2. The generated redesign to assess.

Design brief:
${input.brief}

Shopping region: ${input.region}
Currency: ${country.currency}
${styleDirection}

Requirements:
- The title must be 3–7 words, specific to this project, and suitable for a saved design card.
- Do not copy the brief or use a generic title such as "Room Redesign".
- The summary must be 1–2 concise sentences grounded in both the brief and the rendered room. Do not claim that exact products have already been matched.
- estimatedTotal must be one whole-number estimate in ${country.currency}, not a range.
- Estimate typical lower-to-mid-market regional retail costs for furniture, lighting, textiles, decor, and finish materials that were added or visibly replaced in the generated redesign.
- Compare the two images carefully. An item or finish already present and substantially unchanged in the original room has zero cost and must not be included.
- If it is unclear whether something changed, exclude it rather than pricing the entire room.
- Exclude delivery, professional labor, and major structural work.
- Estimate independently from the image comparison. Do not cap, reduce, or alter the estimate to fit an assumed budget.
- Do not invent invisible work or assume premium brands that cannot be identified from the images.`,
              },
              {
                type: 'file',
                filename: 'original-room',
                mediaType: originalImageMediaType,
                data: originalImageBytes,
              },
              {
                type: 'file',
                filename: 'generated-redesign',
                mediaType: finalImageMediaType,
                data: imageBytes,
              },
            ],
          },
        ],
      });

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
            title: analysisResult.output.title,
            summary: analysisResult.output.summary,
            estimatedTotal: analysisResult.output.estimatedTotal,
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
