'use node';

import { generateImage } from 'ai';
import { v } from 'convex/values';

import { boundedText } from '../../../shared/boundedText';
import { internal } from '../../_generated/api';
import { internalAction } from '../../_generated/server';
import {
  getRoomRenderingModel,
  requireAiGatewayApiKey,
} from '../functions/designAiConfiguration';
import { formatBudget } from '../functions/formatBudget';

const maximumGeneratedImageBytes = 12 * 1024 * 1024;
const generatedImageOptions = {
  quality: 'medium',
  outputFormat: 'jpeg',
  outputCompression: 88,
} as const;

export const generate = internalAction({
  args: {
    designJobId: v.id('designJobs'),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const input = await ctx.runQuery(
      internal.designJobs.queries.getGenerationInput.get,
      args,
    );

    if (input.renderedImage) {
      return null;
    }

    requireAiGatewayApiKey();
    const originalImage = await ctx.storage.get(input.originalImageStorageId);

    if (!originalImage) {
      throw new Error('The original room image is no longer available');
    }

    const styleDirection = input.styleName
      ? `Style direction: ${input.styleName}.`
      : '';
    const formattedBudget = formatBudget(input.region, input.budget);
    const prompt = `Edit the user's room photo to match their request.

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
    const result = await generateImage({
      model: getRoomRenderingModel(),
      prompt: {
        text: prompt,
        images: [new Uint8Array(await originalImage.arrayBuffer())],
      },
      size: '1536x1024',
      providerOptions: {
        openai: generatedImageOptions,
      },
      maxRetries: 0,
    });
    const mediaType = requireSupportedImageMediaType(result.image.mediaType);
    const imageBytes = Buffer.from(result.image.base64, 'base64');

    if (
      imageBytes.byteLength === 0 ||
      imageBytes.byteLength > maximumGeneratedImageBytes ||
      !matchesImageMediaType(imageBytes, mediaType)
    ) {
      throw new Error('The generated room image was invalid');
    }

    const imageBuffer = new ArrayBuffer(imageBytes.byteLength);
    new Uint8Array(imageBuffer).set(imageBytes);
    const finalImageStorageId = await ctx.storage.store(
      new Blob([imageBuffer], { type: mediaType }),
    );
    const warnings = result.warnings
      .slice(0, 20)
      .map((warning) =>
        boundedText(
          warning.type === 'unsupported'
            ? `${warning.feature}: ${warning.details ?? 'not supported'}`
            : warning.type,
          1_000,
        ),
      );

    await ctx.runMutation(
      internal.designJobs.mutations.recordRenderedImage.record,
      {
        designJobId: args.designJobId,
        finalImageStorageId,
        finalImageMediaType: mediaType,
        imageAlt: input.styleName
          ? `Redesigned room in a ${input.styleName} direction`
          : 'Redesigned room',
        prompt: boundedText(prompt, 8_000),
        warnings,
      },
    );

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
