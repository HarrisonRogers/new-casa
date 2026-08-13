import { v } from 'convex/values';

import { query } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';

export const list = query({
  args: {},
  returns: v.any(),
  handler: async (ctx) => {
    const user = await requireCurrentUser(ctx);
    const chats = await ctx.db
      .query('designChats')
      .withIndex('by_userId_and_updatedAt', (index) =>
        index.eq('userId', user._id),
      )
      .order('desc')
      .take(30);

    return await Promise.all(
      chats.map(async (chat) => ({
        ...chat,
        latestJob: chat.latestJobId
          ? await ctx.db.get('designJobs', chat.latestJobId)
          : null,
      })),
    );
  },
});
