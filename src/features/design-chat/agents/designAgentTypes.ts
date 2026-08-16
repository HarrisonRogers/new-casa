import { type UIMessage } from 'ai';

import { type RenderedDesign } from '@/features/design-chat/schemas/designSchemas';

type DesignAgentTools = {
  renderRoomDesign: {
    input: Record<string, never>;
    output: RenderedDesign;
  };
};

export type DesignAgentUIMessage = UIMessage<unknown, never, DesignAgentTools>;
