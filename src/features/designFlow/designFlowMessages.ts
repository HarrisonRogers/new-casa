import { type ChatStatus } from 'ai';

import { type DesignAgentUIMessage } from '@/features/design-chat/agents/designAgentTypes';

const designToolTypes = [
  'tool-analyzeDormRoom',
  'tool-searchAffordableProducts',
  'tool-verifyProductListings',
  'tool-createRoomDesignPlan',
  'tool-renderRoomDesign',
] as const;

export function findCompletedDesign(messages: DesignAgentUIMessage[]) {
  const reversedParts = getAssistantParts(messages).reverse();
  const renderPart = reversedParts.find(
    (part) =>
      part.type === 'tool-renderRoomDesign' &&
      part.state === 'output-available',
  );
  const productsPart = reversedParts.find(
    (part) =>
      part.type === 'tool-verifyProductListings' &&
      part.state === 'output-available',
  );

  if (!renderPart || !productsPart) return undefined;

  return {
    result: renderPart.output,
    products: productsPart.output.products,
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
        designToolTypes.some((toolType) => toolType === part.type) &&
        'state' in part &&
        (part.state === 'output-error' || part.state === 'output-denied'),
    );

  if (
    failedPart?.type === 'tool-analyzeDormRoom' ||
    failedPart?.type === 'tool-searchAffordableProducts' ||
    failedPart?.type === 'tool-verifyProductListings' ||
    failedPart?.type === 'tool-createRoomDesignPlan' ||
    failedPart?.type === 'tool-renderRoomDesign'
  ) {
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
  const parts = getAssistantParts(messages);

  if (hasCompletedTool(parts, 'tool-renderRoomDesign')) {
    return 'Saving your finished design…';
  }
  if (hasCompletedTool(parts, 'tool-createRoomDesignPlan')) {
    return 'Rendering the new room around your selected products…';
  }
  if (hasCompletedTool(parts, 'tool-verifyProductListings')) {
    return 'Planning where every product will go…';
  }
  if (hasCompletedTool(parts, 'tool-searchAffordableProducts')) {
    return 'Checking current prices and product availability…';
  }
  if (hasCompletedTool(parts, 'tool-analyzeDormRoom')) {
    return 'Finding real products that suit your room and budget…';
  }

  return 'Analysing the room, light, layout, and existing furniture…';
}

function getAssistantParts(messages: DesignAgentUIMessage[]) {
  return messages
    .filter((message) => message.role === 'assistant')
    .flatMap((message) => message.parts);
}

function hasCompletedTool(
  parts: ReturnType<typeof getAssistantParts>,
  toolType: (typeof designToolTypes)[number],
) {
  return parts.some(
    (part) => part.type === toolType && part.state === 'output-available',
  );
}
