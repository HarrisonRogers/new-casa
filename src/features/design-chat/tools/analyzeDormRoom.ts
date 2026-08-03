import { openai } from '@ai-sdk/openai';
import { generateText, Output, tool } from 'ai';
import { z } from 'zod';

import { type WaitForTextRequest } from '@/features/design-chat/rateLimit/createTextRequestPacer';
import {
  designRequestContextSchema,
  roomAnalysisSchema,
} from '@/features/design-chat/schemas/designSchemas';

export const createAnalyzeDormRoomTool = (
  waitForTextRequest: WaitForTextRequest,
) =>
  tool({
    description:
      'Analyse the uploaded dorm bedroom before any shopping or design work. This must be the first design tool called.',
    inputSchema: z.object({}),
    outputSchema: roomAnalysisSchema,
    contextSchema: designRequestContextSchema,
    execute: async (_input, { context, abortSignal }) => {
      await waitForTextRequest();
      const result = await generateText({
        model: openai('gpt-5.6-luna'),
        output: Output.object({
          name: 'dormRoomAnalysis',
          description:
            'A grounded visual analysis of the uploaded dorm bedroom.',
          schema: roomAnalysisSchema,
        }),
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: `Analyse this uploaded dorm bedroom for a realistic, affordable redesign.

User brief: ${context.brief}
Style direction: ${context.styleName ?? 'No preset selected'}
Shopping region: ${context.region}
Total budget: ${context.budget}

Describe only what can reasonably be inferred from the image. Treat measurements as estimates and assign confidence. Identify fixed architecture, furniture already present, circulation constraints, natural and artificial light, likely dorm restrictions, and which affordable product categories would have the greatest effect. Do not invent hidden room features.`,
              },
              {
                type: 'file',
                data: new URL(context.roomImageUrl),
                mediaType: context.roomImageMediaType,
                filename: 'uploaded-dorm-room',
              },
            ],
          },
        ],
        abortSignal,
      });

      return result.output;
    },
  });
