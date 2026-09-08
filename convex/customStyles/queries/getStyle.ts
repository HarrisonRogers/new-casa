import { v } from 'convex/values';
import { query } from '../../_generated/server';
import schema from '../../schema';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';

export const get = query({
  args: { styleId: v.string() },
  returns: v.union(schema.doc('customStyles'), v.null()),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const id = ctx.db.normalizeId('customStyles', args.styleId);
    const style = id ? await ctx.db.get('customStyles', id) : null;
    return style?.userId === user._id ? style : null;
  },
});
