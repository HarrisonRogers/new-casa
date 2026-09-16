import type { Doc } from '../../_generated/dataModel';
import type { QueryCtx } from '../../_generated/server';
import { getDesignConversationId } from './getDesignConversationId';

/** Shared public fields for library cards and design details. Callers check ownership. */
export async function toDesignListItem(ctx: QueryCtx, design: Doc<'designs'>) {
  return {
    _id: design._id,
    conversationId: await getDesignConversationId(ctx, design),
    title: design.title,
    category: design.category ?? 'interior',
    concept: design.concept,
    styleName: design.styleName,
    customStyleId: design.customStyleId,
    styleSnapshot: design.styleSnapshot,
    originalImageUrl: design.originalImageId
      ? await ctx.storage.getUrl(design.originalImageId)
      : null,
    imageUrl: await ctx.storage.getUrl(design.finalImageStorageId),
    imageAlt: design.imageAlt,
    // Older refinements may still contain a placeholder or inherited estimate.
    estimatedTotal: design.rootDesignId ? undefined : design.estimatedTotal,
    currency: design.currency,
    updatedAt: design.updatedAt,
    rootDesignId: design.rootDesignId,
    parentDesignId: design.parentDesignId,
    refinementRequest: design.refinementRequest,
    versionNumber: design.versionNumber,
    refinementCount: design.refinementCount,
  };
}
