import { v } from 'convex/values';

import { query } from '../../_generated/server';
import { getUserByTokenIdentifier } from '../../users/functions/getUserByTokenIdentifier';
import { requireUserIdentity } from '../../users/functions/requireUserIdentity';
import { designListItemValidator } from '../validators/design';
import { toDesignListItem } from '../functions/toDesignListItem';

const maximumDesigns = 50;

export const list = query({
  args: { conversationsOnly: v.optional(v.boolean()) },
  returns: v.array(designListItemValidator),
  handler: async (ctx, args) => {
    const identity = await requireUserIdentity(ctx);
    const user = await getUserByTokenIdentifier(ctx, identity.tokenIdentifier);

    if (!user) {
      return [];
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
