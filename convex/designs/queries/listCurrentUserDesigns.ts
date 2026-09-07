import { v } from 'convex/values';

import { query } from '../../_generated/server';
import { getUserByTokenIdentifier } from '../../users/functions/getUserByTokenIdentifier';
import { requireUserIdentity } from '../../users/functions/requireUserIdentity';
import { designListItemValidator } from '../validators/design';

const maximumDesigns = 50;

export const list = query({
  args: {},
  returns: v.array(designListItemValidator),
  handler: async (ctx) => {
    const identity = await requireUserIdentity(ctx);
    const user = await getUserByTokenIdentifier(ctx, identity.tokenIdentifier);

    if (!user) {
      return [];
    }

    const designs = await ctx.db
      .query('designs')
      .withIndex('by_userId_and_updatedAt', (index) =>
        index.eq('userId', user._id),
      )
      .order('desc')
      .take(maximumDesigns);

    return await Promise.all(
      designs.map(async (design) => ({
        _id: design._id,
        title: design.title,
        concept: design.concept,
        styleName: design.styleName,
        customStyleId: design.customStyleId,
        styleSnapshot: design.styleSnapshot,
        originalImageUrl: design.originalImageId
          ? await ctx.storage.getUrl(design.originalImageId)
          : null,
        imageUrl: await ctx.storage.getUrl(design.finalImageStorageId),
        imageAlt: design.imageAlt,
        estimatedTotal: design.estimatedTotal,
        currency: design.currency,
        updatedAt: design.updatedAt,
      })),
    );
  },
});
