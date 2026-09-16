import { v } from 'convex/values';

import { designCategoryValidator } from '../../schema/shared';
import { query } from '../../_generated/server';
import { getUserByTokenIdentifier } from '../../users/functions/getUserByTokenIdentifier';
import { requireUserIdentity } from '../../users/functions/requireUserIdentity';
import { designListItemValidator } from '../validators/design';
import { toDesignListItem } from '../functions/toDesignListItem';

const maximumDesigns = 50;

export const list = query({
  args: {
    conversationsOnly: v.optional(v.boolean()),
    category: v.optional(designCategoryValidator),
  },
  returns: v.array(designListItemValidator),
  handler: async (ctx, args) => {
    const identity = await requireUserIdentity(ctx);
    const user = await getUserByTokenIdentifier(ctx, identity.tokenIdentifier);

    if (!user) {
      return [];
    }

    // Filter by indexed category before limiting. Legacy rows belong to Indoor;
    // merge that bounded bucket with explicit interiors without a data migration.
    if (args.category) {
      const categories =
        args.category === 'interior'
          ? (['interior', undefined] as const)
          : (['exterior'] as const);
      const buckets = await Promise.all(
        categories.map((category) =>
          (args.conversationsOnly
            ? ctx.db
                .query('designs')
                .withIndex('by_userId_and_rootDesignId_and_category', (q) =>
                  q
                    .eq('userId', user._id)
                    .eq('rootDesignId', undefined)
                    .eq('category', category),
                )
            : ctx.db
                .query('designs')
                .withIndex('by_userId_and_category', (q) =>
                  q.eq('userId', user._id).eq('category', category),
                )
          )
            .order('desc')
            .take(maximumDesigns),
        ),
      );
      const designs = buckets
        .flat()
        .sort((a, b) => b._creationTime - a._creationTime)
        .slice(0, maximumDesigns);
      return await Promise.all(
        designs.map((design) => toDesignListItem(ctx, design)),
      );
    }
    const designsQuery = ctx.db.query('designs');
    const designs = await (
      args.conversationsOnly
        ? designsQuery.withIndex('by_userId_and_rootDesignId', (q) =>
            q.eq('userId', user._id).eq('rootDesignId', undefined),
          )
        : designsQuery.withIndex('by_userId_and_updatedAt', (q) =>
            q.eq('userId', user._id),
          )
    )
      .order('desc')
      .take(maximumDesigns);

    return await Promise.all(
      designs.map((design) => toDesignListItem(ctx, design)),
    );
  },
});
