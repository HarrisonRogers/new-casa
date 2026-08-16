import { generateImage, tool } from 'ai';

import { designAiConfiguration } from '@/features/design-chat/ai/designAiConfiguration';
import {
  designProjectMetadataSchema,
  designRequestContextSchema,
  renderedDesignSchema,
} from '@/features/design-chat/schemas/designSchemas';
import { formatBudget } from '@/features/onboarding/onboardingOptions';

const gptImage2EditOptions = {
  quality: 'medium',
  outputFormat: 'jpeg',
  outputCompression: 88,
} as const;

export const renderRoomDesignTool = tool({
  description:
    'Generate a redesigned room image and attach a distinctive project title and summary derived from the user’s request.',
  inputSchema: designProjectMetadataSchema,
  outputSchema: renderedDesignSchema,
  contextSchema: designRequestContextSchema,
  execute: async (metadata, { context, abortSignal }) => {
    const styleDirection = context.styleName
      ? `Style direction: ${context.styleName}.`
      : '';
    const formattedBudget = formatBudget(context.region, context.budget);
    const prompt = `Edit the user's room photo to match their request.

User request:
${context.brief}

${styleDirection}

Budget: ${formattedBudget} total for this room redesign.
Design the room so furniture, finishes, and accessories look realistically achievable at this spend. Match material quality, furniture completeness, and decorative density to the budget. A lower budget should look simpler and more affordable, not sparse or unfinished. A higher budget can look more refined. Do not add luxury pieces that would clearly exceed this budget, and do not make the room look more expensive than this amount can support.

Hard requirements:
- Preserve the original camera position, perspective, walls, ceiling, floor, doors, windows, built-ins, and natural lighting direction.
- Do not add extra windows or enlarge the room.
- Make the result photorealistic.
- Do not add text labels, arrows, watermarks, or a moodboard layout.`;

    const result = await generateImage({
      model: designAiConfiguration.roomRenderingModel,
      prompt: {
        text: prompt,
        images: [context.roomImageUrl],
      },
      size: '1536x1024',
      providerOptions: {
        openai: gptImage2EditOptions,
      },
      abortSignal,
    });

    return {
      ...metadata,
      base64: result.image.base64,
      mediaType: result.image.mediaType,
      alt: context.styleName
        ? `Redesigned room in a ${context.styleName} direction`
        : 'Redesigned room',
      prompt,
      warnings: result.warnings.map((warning) =>
        warning.type === 'unsupported'
          ? `${warning.feature}: ${warning.details ?? 'not supported'}`
          : warning.type,
      ),
    };
  },
  toModelOutput: ({ output }) => ({
    type: 'text',
    value: JSON.stringify({
      imageGenerated: true,
      mediaType: output.mediaType,
      warnings: output.warnings,
    }),
  }),
});
