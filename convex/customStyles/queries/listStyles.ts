import { v } from 'convex/values';
import { query } from '../../_generated/server';
import schema from '../../schema';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';

const maximumStyles = 50;

export const list = query({
  args: {},
  returns: v.array(schema.doc('customStyles')),
  handler: async (ctx) => {
    const user = await requireCurrentUser(ctx);
    return await ctx.db
      .query('customStyles')
      .withIndex('by_userId_and_updatedAt', (q) => q.eq('userId', user._id))
      .order('desc')
      .take(maximumStyles);
  },
});
