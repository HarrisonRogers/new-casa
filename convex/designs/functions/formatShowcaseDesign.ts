import type { Doc, Id } from '../../_generated/dataModel';
import type { QueryCtx } from '../../_generated/server';

export async function formatShowcaseDesign(
  ctx: QueryCtx,
  design: Doc<'designs'>,
  viewerId: Id<'users'>,
) {
  const [imageUrl, viewerVote] = await Promise.all([
    ctx.storage.getUrl(design.finalImageStorageId),
    ctx.db
      .query('designVotes')
      .withIndex('by_userId_and_designId', (index) =>
        index.eq('userId', viewerId).eq('designId', design._id),
      )
      .unique(),
  ]);

  return {
    _id: design._id,
    _creationTime: design._creationTime,
    title: design.title,
    concept: design.concept,
    styleName: design.styleName,
    imageUrl,
    imageAlt: design.imageAlt,
    estimatedTotal: design.estimatedTotal,
    currency: design.currency,
    likes: design.likes ?? 0,
    viewerHasUpvoted: viewerVote !== null,
  };
}
