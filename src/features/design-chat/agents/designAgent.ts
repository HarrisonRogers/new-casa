import '@tanstack/react-start/server-only';

import { isLoopFinished, ToolLoopAgent } from 'ai';

import { defaultCountry } from '../../../../shared/countries';
import { designAiConfiguration } from '@/features/design-chat/ai/designAiConfiguration';
import {
  designRequestContextSchema,
  type CompletedDesignResult,
  type DesignRequestContext,
} from '@/features/design-chat/schemas/designSchemas';
import { createTextRequestPacer } from '@/features/design-chat/rateLimit/createTextRequestPacer';
import { createAnalyzeDormRoomTool } from '@/features/design-chat/tools/analyzeDormRoom';
import { createRoomDesignPlanTool } from '@/features/design-chat/tools/createRoomDesignPlan';
import { renderRoomDesignTool } from '@/features/design-chat/tools/renderRoomDesign';
import { createSearchAffordableProductsTool } from '@/features/design-chat/tools/searchAffordableProducts';
import { createVerifyProductListingsTool } from '@/features/design-chat/tools/verifyProductListings';

const toolSequence = [
  'analyzeDormRoom',
  'searchAffordableProducts',
  'verifyProductListings',
  'createRoomDesignPlan',
  'renderRoomDesign',
] as const;

const emptyDesignContext = {
  roomImageUrl: 'data:image/jpeg;base64,',
  roomImageMediaType: 'image/jpeg',
  brief: 'Dorm room redesign',
  region: defaultCountry,
  budget: 1,
  styleName: null,
} satisfies DesignRequestContext;

export function createDesignAgent(
  abortSignal?: AbortSignal,
  onDesignComplete?: (result: CompletedDesignResult) => Promise<void>,
) {
  const textRequestPacer = createTextRequestPacer(abortSignal);
  const designTools = {
    analyzeDormRoom: createAnalyzeDormRoomTool(textRequestPacer),
    searchAffordableProducts:
      createSearchAffordableProductsTool(textRequestPacer),
    verifyProductListings: createVerifyProductListingsTool(textRequestPacer),
    createRoomDesignPlan: createRoomDesignPlanTool(textRequestPacer),
    renderRoomDesign: renderRoomDesignTool,
  };

  return new ToolLoopAgent({
    id: 'dorm-room-designer',
    model: designAiConfiguration.coordinator.model,
    providerOptions: designAiConfiguration.coordinator.providerOptions,
    maxOutputTokens: 12_000,
    callOptionsSchema: designRequestContextSchema,
    instructions: `You are Interior AI's dorm-bedroom design coordinator.

Follow the required tool sequence exactly. Carry the complete typed result from each tool into the next tool. Do not shop before analysing the room, do not plan with products that were not verified into the request catalogue, and do not render before the plan exists.

The user's photographed room and prompt are the source of truth. Make purposeful use of most of the user's product budget instead of optimising for the cheapest possible result, while keeping the design dorm-safe, region-appropriate, and reproducible with the verified catalogue products. Never add filler or exceed the budget just to increase spend. Never silently substitute a more expensive reasoning model. If a tool fails, do not continue the design sequence; briefly explain which stage stopped and suggest a useful change. After the render tool completes, briefly tell the user the result is ready, mention the estimated product total, and invite a specific revision.`,
    tools: designTools,
    toolsContext: {
      analyzeDormRoom: emptyDesignContext,
      searchAffordableProducts: emptyDesignContext,
      verifyProductListings: emptyDesignContext,
      createRoomDesignPlan: emptyDesignContext,
      renderRoomDesign: emptyDesignContext,
    },
    // Temporarily leave the tool loop uncapped so long design tests can complete.
    // Change this back to isStepCount(N) here when a production cost/safety cap
    // is wanted; provider context, rate, timeout, and abort limits still apply.
    stopWhen: isLoopFinished(),
    prepareCall: ({ options, ...settings }) => ({
      ...settings,
      toolsContext: {
        analyzeDormRoom: options,
        searchAffordableProducts: options,
        verifyProductListings: options,
        createRoomDesignPlan: options,
        renderRoomDesign: options,
      },
    }),
    prepareStep: async ({ steps }) => {
      await textRequestPacer.wait();

      const hasToolError = steps.some((step) =>
        step.content.some((part) => part.type === 'tool-error'),
      );

      if (hasToolError) {
        return {
          activeTools: [],
          toolChoice: 'none',
        };
      }

      const completedTools = new Set(
        steps.flatMap((step) =>
          step.toolResults.map((toolResult) => toolResult.toolName),
        ),
      );
      const nextTool = toolSequence.find(
        (toolName) => !completedTools.has(toolName),
      );

      if (!nextTool) {
        return {
          activeTools: [],
          toolChoice: 'none',
        };
      }

      return {
        activeTools: [nextTool],
        toolChoice: {
          type: 'tool',
          toolName: nextTool,
        },
      };
    },
    onEnd: async (result) => {
      if (!onDesignComplete) return;

      const renderResult = result.staticToolResults.find(
        (toolResult) => toolResult.toolName === 'renderRoomDesign',
      );

      if (!renderResult) return;

      await onDesignComplete({
        products: renderResult.input.products,
        plan: renderResult.input.plan,
        render: renderResult.output,
      });
    },
  });
}
