import { generateText, Output, tool } from 'ai';
import { z } from 'zod';

import { designAiConfiguration } from '@/features/design-chat/ai/designAiConfiguration';
import {
  getBudgetUsageTargets,
  requireCompleteProductSet,
} from '@/features/design-chat/budgetUsage';
import { type TextRequestPacer } from '@/features/design-chat/rateLimit/createTextRequestPacer';
import {
  designPlanSchema,
  designRequestContextSchema,
  productSchema,
  roomAnalysisSchema,
} from '@/features/design-chat/schemas/designSchemas';

export const createRoomDesignPlanTool = (textRequestPacer: TextRequestPacer) =>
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

      requireCompleteProductSet({
        products,
        budget: context.budget,
        stage: 'Room planning',
      });

      const budgetTargets = getBudgetUsageTargets(context.budget);
      const catalogueTotal = Number(
        products
          .reduce((total, product) => total + product.price, 0)
          .toFixed(2),
      );
      const result = await textRequestPacer.run(() =>
        generateText({
          model: designAiConfiguration.roomPlanning.model,
          providerOptions: designAiConfiguration.roomPlanning.providerOptions,
          maxOutputTokens: 8_000,
          maxRetries: 0,
          output: Output.object({
            name: 'roomDesignPlan',
            description:
              'A product-grounded layout and rendering plan for the uploaded room.',
            schema: designPlanSchema,
          }),
          prompt: `Create a realistic redesign plan for the detected room type.

User brief: ${context.brief}
Detected room type: ${analysis.roomType}
Room-type evidence: ${analysis.roomTypeReasoning}
Room-type confidence: ${analysis.roomTypeConfidence}
Style: ${context.styleName ?? analysis.styleDirection.join(', ')}
Total budget (hard maximum): ${context.budget}
Preferred placed-product total: about ${budgetTargets.preferred}
Normal minimum placed-product total: ${budgetTargets.minimum}
Verified catalogue total: ${catalogueTotal}
Room analysis: ${JSON.stringify(analysis)}
Verified product catalogue: ${JSON.stringify(products)}

Set the plan's roomType to exactly ${analysis.roomType}. Use that room type to determine the appropriate functions, layout conventions, product choices, practical constraints, and safety requirements. If the type is multiPurposeRoom or the confidence is low, preserve the functions supported by the visible evidence and user brief instead of forcing a single-purpose layout.

Use only the products in the verified catalogue. Preserve the photographed architecture, camera position, windows, doors, built-ins, and any items marked to keep. Maintain clear circulation and a believable scale. Avoid permanent structural work or drilling unless the brief explicitly requires it.

Use every verified product that safely and meaningfully fits the plan so the finished design uses most of the available budget. Include each used product exactly once in productPlacements. Normally the placed products should total at least ${budgetTargets.minimum}, ideally around ${budgetTargets.preferred}, without exceeding ${context.budget}. If the verified catalogue total is below that range, use all suitable catalogue products rather than inventing additions. Never force a product into an unsafe, impractical, or physically implausible placement merely to spend more.

The renderPrompt must explicitly map every selected product ID to its placement and tell the image model not to introduce unlisted furniture.`,
          abortSignal,
        }),
      );

      const plannedProductIds = result.output.productPlacements.map(
        (placement) => placement.productId,
      );
      const uniquePlannedProductIds = new Set(plannedProductIds);
      const verifiedProductIds = new Set(products.map((product) => product.id));

      if (
        result.output.roomType !== analysis.roomType ||
        uniquePlannedProductIds.size !== plannedProductIds.length ||
        uniquePlannedProductIds.size !== verifiedProductIds.size ||
        [...uniquePlannedProductIds].some(
          (productId) => !verifiedProductIds.has(productId),
        )
      ) {
        throw new Error(
          'The room plan changed the detected room type or did not place every verified product exactly once, so rendering was stopped.',
        );
      }

      return result.output;
    },
  });
