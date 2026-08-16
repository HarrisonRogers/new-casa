import { type ChatStatus } from 'ai';

import { type DesignAgentUIMessage } from '@/features/design-chat/agents/designAgentTypes';

export function findCompletedDesign(messages: DesignAgentUIMessage[]) {
  const renderPart = getAssistantParts(messages)
    .reverse()
    .find(
      (part) =>
        part.type === 'tool-renderRoomDesign' &&
        part.state === 'output-available',
    );

  if (!renderPart) return undefined;

  return {
    result: renderPart.output,
  };
}

export function getGenerationError(
  messages: DesignAgentUIMessage[],
  status: ChatStatus,
  hasCompletedDesign: boolean,
) {
  const failedPart = getAssistantParts(messages)
    .reverse()
    .find(
      (part) =>
        part.type === 'tool-renderRoomDesign' &&
        'state' in part &&
        (part.state === 'output-error' || part.state === 'output-denied'),
    );

  if (failedPart?.type === 'tool-renderRoomDesign') {
    if (failedPart.state === 'output-error') {
      return new Error(failedPart.errorText);
    }

    return new Error('The design generation tool was not allowed to run.');
  }

  if (status === 'ready' && messages.length > 0 && !hasCompletedDesign) {
    return new Error(
      'The design stopped before the final room image was ready. Please try again.',
    );
  }

  return undefined;
}

export function getGenerationStatus(messages: DesignAgentUIMessage[]) {
  const hasRendered = getAssistantParts(messages).some(
    (part) =>
      part.type === 'tool-renderRoomDesign' &&
      part.state === 'output-available',
  );

  return hasRendered
    ? 'Saving your finished design…'
    : 'Rendering your redesigned room…';
}

function getAssistantParts(messages: DesignAgentUIMessage[]) {
  return messages
    .filter((message) => message.role === 'assistant')
    .flatMap((message) => message.parts);
}
