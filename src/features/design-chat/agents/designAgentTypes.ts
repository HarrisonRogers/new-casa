import { type UIMessage } from 'ai';

import {
  type DesignProjectMetadata,
  type RenderedDesign,
} from '@/features/design-chat/schemas/designSchemas';

type DesignAgentTools = {
  renderRoomDesign: {
    input: DesignProjectMetadata;
    output: RenderedDesign;
  };
};

export type DesignAgentUIMessage = UIMessage<unknown, never, DesignAgentTools>;
