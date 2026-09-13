import { v } from 'convex/values';
import { mutation } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';

/** Only viewing the unread image clears its marker. An older image finishing
 * loading cannot accidentally acknowledge a newer edit that completed meanwhile. */
export const mark = mutation({
  args: { designId: v.id('designs') },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const design = await ctx.db.get('designs', args.designId);
    if (!design || design.userId !== user._id)
      throw new Error('Design not found');
    if (!design.rootDesignId) return null;
    const root = await ctx.db.get('designs', design.rootDesignId);
    if (root?.userId === user._id && root.unseenRefinementId === design._id)
      await ctx.db.patch(root._id, { unseenRefinementId: undefined });
    return null;
  },
});
