import type { Doc } from '../../_generated/dataModel';
import type { QueryCtx } from '../../_generated/server';
import { getDesignConversationId } from './getDesignConversationId';
import { privateMediaUrl } from '../../../shared/privateMedia';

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
      ? privateMediaUrl({
          resource: 'designs',
          resourceId: design._id,
          variant: 'original',
        })
      : null,
    imageUrl: privateMediaUrl({
      resource: 'designs',
      resourceId: design._id,
      variant: 'generated',
    }),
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
