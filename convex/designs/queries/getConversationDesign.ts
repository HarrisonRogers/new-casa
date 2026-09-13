import { v } from 'convex/values';
import { query } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';
import { toDesignDetail } from '../functions/toDesignDetail';
import { designDetailValidator } from '../validators/design';

/** Resolves an image within an owned conversation. By default it follows the
 * newest successful iteration; selecting an older image never changes the route. */
export const get = query({
  args: {
    rootDesignId: v.id('designs'),
    selectedDesignId: v.optional(v.id('designs')),
  },
  returns: v.union(v.null(), designDetailValidator),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const root = await ctx.db.get('designs', args.rootDesignId);
    if (!root || root.userId !== user._id || root.rootDesignId) return null;
    const selected = args.selectedDesignId
      ? await ctx.db.get('designs', args.selectedDesignId)
      : ((await ctx.db
          .query('designs')
          .withIndex('by_userId_and_rootDesignId', (q) =>
            q.eq('userId', user._id).eq('rootDesignId', root._id),
          )
          .order('desc')
          .first()) ?? root);
    if (
      !selected ||
      selected.userId !== user._id ||
      (selected.rootDesignId ?? selected._id) !== root._id
    )
      return null;
    return toDesignDetail(ctx, selected);
  },
});
