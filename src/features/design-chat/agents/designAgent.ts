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
import { createAnalyzeRoomTool } from '@/features/design-chat/tools/analyzeRoom';
import { createRoomDesignPlanTool } from '@/features/design-chat/tools/createRoomDesignPlan';
import { renderRoomDesignTool } from '@/features/design-chat/tools/renderRoomDesign';
import { createSearchAffordableProductsTool } from '@/features/design-chat/tools/searchAffordableProducts';
import { createVerifyProductListingsTool } from '@/features/design-chat/tools/verifyProductListings';

const toolSequence = [
  'analyzeRoom',
  'searchAffordableProducts',
  'verifyProductListings',
  'createRoomDesignPlan',
  'renderRoomDesign',
] as const;

const emptyDesignContext = {
  roomImageUrl: 'data:image/jpeg;base64,',
  roomImageMediaType: 'image/jpeg',
  brief: 'Room redesign',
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
    analyzeRoom: createAnalyzeRoomTool(textRequestPacer),
    searchAffordableProducts:
      createSearchAffordableProductsTool(textRequestPacer),
    verifyProductListings: createVerifyProductListingsTool(textRequestPacer),
    createRoomDesignPlan: createRoomDesignPlanTool(textRequestPacer),
    renderRoomDesign: renderRoomDesignTool,
  };

  return new ToolLoopAgent({
    id: 'room-designer',
    model: designAiConfiguration.coordinator.model,
    providerOptions: designAiConfiguration.coordinator.providerOptions,
    maxOutputTokens: 12_000,
    callOptionsSchema: designRequestContextSchema,
    instructions: `You are Interior AI's general room design coordinator.

Follow the required tool sequence exactly. Carry the complete typed result from each tool into the next tool. Do not shop before analysing the room, do not plan with products that were not verified into the request catalogue, and do not render before the plan exists.

The user's photographed room and prompt are the source of truth. The analysis tool must identify the room type before product research begins, and that classification must guide the room-specific functional, safety, layout, and product decisions in every later tool. IMPORTANT: aim for a verified product total of at least 85% of the user's budget and do not exceed the budget. Cheap pillows and accents are fine; larger furniture should carry most of the spend. Never add filler just to increase spend. Never silently substitute a more expensive reasoning model. If a tool fails, do not continue the design sequence; briefly explain which stage stopped and suggest a useful change. After the render tool completes, briefly tell the user the result is ready, mention the estimated product total, and invite a specific revision.`,
    tools: designTools,
    toolsContext: {
      analyzeRoom: emptyDesignContext,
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
        analyzeRoom: options,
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
