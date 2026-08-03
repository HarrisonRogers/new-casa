import { openai } from '@ai-sdk/openai';
import { generateText, Output, tool } from 'ai';
import { z } from 'zod';

import { type WaitForTextRequest } from '@/features/design-chat/rateLimit/createTextRequestPacer';
import {
  designPlanSchema,
  designRequestContextSchema,
  productSchema,
  roomAnalysisSchema,
} from '@/features/design-chat/schemas/designSchemas';

export const createRoomDesignPlanTool = (
  waitForTextRequest: WaitForTextRequest,
) =>
  tool({
    description:
      'Create the exact layout and rendering plan using only the verified catalogue products and the existing room.',
    inputSchema: z.object({
      analysis: roomAnalysisSchema,
      products: z.array(productSchema).max(8),
    }),
    outputSchema: designPlanSchema,
    contextSchema: designRequestContextSchema,
    execute: async ({ analysis, products }, { context, abortSignal }) => {
      if (products.length === 0) {
        throw new Error(
          'No affordable retailer products could be verified, so the room plan was not generated.',
        );
      }

      await waitForTextRequest();
      const result = await generateText({
        model: openai('gpt-5.6-luna'),
        output: Output.object({
          name: 'dormRoomDesignPlan',
          description:
            'A product-grounded layout and rendering plan for the uploaded room.',
          schema: designPlanSchema,
        }),
        prompt: `Create a realistic dorm-bedroom redesign plan.

User brief: ${context.brief}
Style: ${context.styleName ?? analysis.styleDirection.join(', ')}
Budget: ${context.budget}
Room analysis: ${JSON.stringify(analysis)}
Verified product catalogue: ${JSON.stringify(products)}

Use only the products in the verified catalogue. Preserve the photographed architecture, camera position, windows, doors, built-ins, and any items marked to keep. Maintain clear circulation and a believable scale. Avoid permanent structural work or drilling unless the brief explicitly requires it.

The renderPrompt must explicitly map every selected product ID to its placement and tell the image model not to introduce unlisted furniture.`,
        abortSignal,
      });

      return result.output;
    },
  });
