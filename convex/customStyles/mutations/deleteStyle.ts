import { v } from 'convex/values';
import { mutation } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';
import { requireStyleOwner } from '../functions/requireStyleOwner';

export const remove = mutation({
  args: { styleId: v.id('customStyles') },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const style = await requireStyleOwner(ctx, user._id, args.styleId);
    await ctx.db.delete('customStyles', style._id);
    return null;
  },
});
