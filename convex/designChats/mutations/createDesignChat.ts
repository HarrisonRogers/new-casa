import { v } from 'convex/values';

import { mutation } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';

export const create = mutation({
  args: {
    creationKey: v.string(),
  },
  returns: v.id('designChats'),
  handler: async (ctx, args) => {
    const creationKey = args.creationKey.trim();

    if (!creationKey || creationKey.length > 128) {
      throw new Error('The design chat creation key is invalid');
    }

    const user = await requireCurrentUser(ctx);

    if (user.activeDesignJobId) {
      const activeJob = await ctx.db.get('designJobs', user.activeDesignJobId);

      if (
        activeJob &&
        (activeJob.status === 'queued' || activeJob.status === 'running')
      ) {
        return activeJob.designChatId;
      }
    }

    const existingChat = await ctx.db
      .query('designChats')
      .withIndex('by_userId_and_creationKey', (query) =>
        query.eq('userId', user._id).eq('creationKey', creationKey),
      )
      .unique();

    if (existingChat) {
      return existingChat._id;
    }

    const now = Date.now();

    return await ctx.db.insert('designChats', {
      userId: user._id,
      title: 'New room design',
      creationKey,
      createdAt: now,
      updatedAt: now,
    });
  },
});
