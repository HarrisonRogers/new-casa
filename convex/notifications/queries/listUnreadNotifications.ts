import { v } from 'convex/values';

import { query } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';

export const list = query({
  args: {},
  returns: v.any(),
  handler: async (ctx) => {
    const user = await requireCurrentUser(ctx);
    return await ctx.db
      .query('notifications')
      .withIndex('by_userId_and_status_and_createdAt', (index) =>
        index.eq('userId', user._id).eq('status', 'unread'),
      )
      .order('desc')
      .take(20);
  },
});
