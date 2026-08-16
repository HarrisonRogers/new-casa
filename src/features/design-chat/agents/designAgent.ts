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
import { renderRoomDesignTool } from '@/features/design-chat/tools/renderRoomDesign';

const emptyDesignContext = {
  roomImageUrl: 'data:image/jpeg;base64,',
  roomImageMediaType: 'image/jpeg',
  brief: 'Room redesign',
  region: defaultCountry,
  budget: 1200,
  styleName: null,
} satisfies DesignRequestContext;

export function createDesignAgent(
  abortSignal?: AbortSignal,
  onDesignComplete?: (result: CompletedDesignResult) => Promise<void>,
) {
  const textRequestPacer = createTextRequestPacer(abortSignal);

  return new ToolLoopAgent({
    id: 'room-designer',
    model: designAiConfiguration.coordinator.model,
    providerOptions: designAiConfiguration.coordinator.providerOptions,
    maxOutputTokens: 4_000,
    callOptionsSchema: designRequestContextSchema,
    instructions: `You are Interior AI's room design coordinator.

Call renderRoomDesign immediately. When calling it, create a distinctive project title and concise project summary from the user's design brief:
- The title must be 3–7 words, specific to this project, and suitable for a saved design card.
- Do not copy the user's brief, use it as a sentence, or fall back to a generic label such as "Room Redesign".
- The summary must be 1–2 concise sentences that paraphrase the desired look, mood, and practical priorities without inventing details.

The user's photographed room, written request, and budget are the only inputs. Do not ask follow-up questions, do not search for products, and do not invent extra design stages. After the render tool completes, briefly tell the user the redesigned room is ready and invite a specific revision.`,
    tools: {
      renderRoomDesign: renderRoomDesignTool,
    },
    toolsContext: {
      renderRoomDesign: emptyDesignContext,
    },
    stopWhen: isLoopFinished(),
    prepareCall: ({ options, ...settings }) => ({
      ...settings,
      toolsContext: {
        renderRoomDesign: options,
      },
    }),
    prepareStep: async ({ steps }) => {
      await textRequestPacer.wait();

      const hasToolError = steps.some((step) =>
        step.content.some((part) => part.type === 'tool-error'),
      );
      const hasRendered = steps.some((step) =>
        step.toolResults.some(
          (toolResult) => toolResult.toolName === 'renderRoomDesign',
        ),
      );

      if (hasToolError || hasRendered) {
        return {
          activeTools: [],
          toolChoice: 'none',
        };
      }

      return {
        activeTools: ['renderRoomDesign'],
        toolChoice: {
          type: 'tool',
          toolName: 'renderRoomDesign',
        },
      };
    },
    onEnd: async (result) => {
      if (!onDesignComplete) return;

      const renderResult = result.staticToolResults.find(
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        (toolResult) => toolResult.toolName === 'renderRoomDesign',
      );

      if (!renderResult) return;

      await onDesignComplete({
        render: renderResult.output,
      });
    },
  });
}
