import { generateText, Output, tool } from 'ai';
import { z } from 'zod';

import { designAiConfiguration } from '@/features/design-chat/ai/designAiConfiguration';
import { type TextRequestPacer } from '@/features/design-chat/rateLimit/createTextRequestPacer';
import {
  designRequestContextSchema,
  roomAnalysisSchema,
} from '@/features/design-chat/schemas/designSchemas';

export const createAnalyzeRoomTool = (textRequestPacer: TextRequestPacer) =>
  tool({
    description:
      'Analyse the uploaded room and identify its room type before any shopping or design work. This must be the first design tool called.',
    inputSchema: z.object({}),
    outputSchema: roomAnalysisSchema,
    contextSchema: designRequestContextSchema,
    execute: async (_input, { context, abortSignal }) => {
      const result = await textRequestPacer.run(() =>
        generateText({
          model: designAiConfiguration.roomAnalysis.model,
          providerOptions: designAiConfiguration.roomAnalysis.providerOptions,
          maxOutputTokens: 4_000,
          maxRetries: 0,
          output: Output.object({
            name: 'roomAnalysis',
            description:
              'A grounded visual analysis and room-type classification of the uploaded room.',
            schema: roomAnalysisSchema,
          }),
          messages: [
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: `Analyse this uploaded room for a realistic, affordable redesign.

User brief: ${context.brief}
Style direction: ${context.styleName ?? 'No preset selected'}
Shopping region: ${context.region}
Total budget: ${context.budget}

First identify the room type from the image and brief. Distinguish between living room, bedroom, bathroom, kitchen, dining room, home office, nursery, entryway, hallway, laundry room, playroom, home gym, garage, outdoor room, studio, multi-purpose room, or other. Use multiPurposeRoom when the visible room clearly serves multiple functions, and other when none of the named types fits. Explain the visual and contextual evidence for the classification and lower confidence when the evidence is ambiguous.

Describe only what can reasonably be inferred from the image. Treat measurements as estimates and assign confidence. Identify fixed architecture, furniture already present, circulation constraints, natural and artificial light, room-specific safety or practical constraints, and which affordable product categories would have the greatest effect. Do not invent hidden room features.`,
                },
                {
                  type: 'file',
                  data: new URL(context.roomImageUrl),
                  mediaType: context.roomImageMediaType,
                  filename: 'uploaded-room',
                },
              ],
            },
          ],
          abortSignal,
        }),
      );

      return result.output;
    },
  });
