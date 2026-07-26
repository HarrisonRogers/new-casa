import { type UIMessage } from 'ai';

import {
  type DesignPlan,
  type Product,
  type ProductSearchResult,
  type ProductVerificationResult,
  type RenderedDesign,
  type RoomAnalysis,
} from '@/features/design-chat/schemas/designSchemas';

type DesignAgentTools = {
  analyzeDormRoom: {
    input: Record<string, never>;
    output: RoomAnalysis;
  };
  searchAffordableProducts: {
    input: {
      analysis: RoomAnalysis;
    };
    output: ProductSearchResult;
  };
  verifyProductListings: {
    input: {
      analysis: RoomAnalysis;
      products: Product[];
    };
    output: ProductVerificationResult;
  };
  createRoomDesignPlan: {
    input: {
      analysis: RoomAnalysis;
      products: Product[];
    };
    output: DesignPlan;
  };
  renderRoomDesign: {
    input: {
      analysis: RoomAnalysis;
      products: Product[];
      plan: DesignPlan;
    };
    output: RenderedDesign;
  };
};

export type DesignAgentUIMessage = UIMessage<unknown, never, DesignAgentTools>;
