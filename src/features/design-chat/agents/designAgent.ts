import { openai } from '@ai-sdk/openai';
import { isStepCount, ToolLoopAgent, type InferAgentUIMessage } from 'ai';

import {
  designRequestContextSchema,
  type DesignRequestContext,
} from '@/features/design-chat/schemas/designSchemas';
import { analyzeDormRoomTool } from '@/features/design-chat/tools/analyzeDormRoom';
import { createRoomDesignPlanTool } from '@/features/design-chat/tools/createRoomDesignPlan';
import { renderRoomDesignTool } from '@/features/design-chat/tools/renderRoomDesign';
import { searchAffordableProductsTool } from '@/features/design-chat/tools/searchAffordableProducts';
import { verifyProductListingsTool } from '@/features/design-chat/tools/verifyProductListings';

const designTools = {
  analyzeDormRoom: analyzeDormRoomTool,
  searchAffordableProducts: searchAffordableProductsTool,
  verifyProductListings: verifyProductListingsTool,
  createRoomDesignPlan: createRoomDesignPlanTool,
  renderRoomDesign: renderRoomDesignTool,
};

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
  region: 'New Zealand',
  budget: 1,
  styleName: null,
} satisfies DesignRequestContext;

export const designAgent = new ToolLoopAgent({
  id: 'dorm-room-designer',
  model: openai('gpt-5.6-luna'),
  callOptionsSchema: designRequestContextSchema,
  instructions: `You are Interior AI's dorm-bedroom design coordinator.

Follow the required tool sequence exactly. Carry the complete typed result from each tool into the next tool. Do not shop before analysing the room, do not plan with unverified products, and do not render before the plan exists.

The user's photographed room and prompt are the source of truth. Keep the design affordable, dorm-safe, region-appropriate, and reproducible with the verified retailer products. Never silently substitute a more expensive reasoning model. If a tool fails, do not continue the design sequence; briefly explain which stage stopped and suggest a useful change. After the render tool completes, briefly tell the user the result is ready, mention the estimated product total, and invite a specific revision.`,
  tools: designTools,
  toolsContext: {
    analyzeDormRoom: emptyDesignContext,
    searchAffordableProducts: emptyDesignContext,
    verifyProductListings: emptyDesignContext,
    createRoomDesignPlan: emptyDesignContext,
    renderRoomDesign: emptyDesignContext,
  },
  stopWhen: isStepCount(8),
  prepareCall: ({ options, ...settings }) => {
    const context = options ?? emptyDesignContext;

    return {
      ...settings,
      toolsContext: {
        analyzeDormRoom: context,
        searchAffordableProducts: context,
        verifyProductListings: context,
        createRoomDesignPlan: context,
        renderRoomDesign: context,
      },
    };
  },
  prepareStep: ({ steps }) => {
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
});

export type DesignAgentUIMessage = InferAgentUIMessage<typeof designAgent>;
