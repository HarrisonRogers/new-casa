import { v } from 'convex/values';

import { query } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';
import { designDetailValidator } from '../validators/design';

export const get = query({
  args: {
    designId: v.string(),
  },
  returns: v.union(designDetailValidator, v.null()),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const designId = ctx.db.normalizeId('designs', args.designId);

    if (!designId) {
      return null;
    }

    const design = await ctx.db.get('designs', designId);

    if (!design || design.userId !== user._id) {
      return null;
    }

    const designJob = await ctx.db
      .query('designJobs')
      .withIndex('by_designId', (index) => index.eq('designId', design._id))
      .unique();

    return {
      _id: design._id,
      _creationTime: design._creationTime,
      public: design.public ?? false,
      likes: design.likes ?? 0,
      title: design.title,
      concept: design.concept,
      summary: design.summary,
      region: design.region,
      styleName: design.styleName,
      originalImageUrl: design.originalImageId
        ? await ctx.storage.getUrl(design.originalImageId)
        : null,
      imageUrl: await ctx.storage.getUrl(design.finalImageStorageId),
      imageMediaType: design.finalImageMediaType,
      imageAlt: design.imageAlt,
      estimatedTotal: design.estimatedTotal,
      budget: designJob?.budget ?? null,
      currency: design.currency,
      warnings: design.warnings,
      updatedAt: design.updatedAt,
    };
  },
});
