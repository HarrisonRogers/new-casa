import { v } from 'convex/values';

import { mutation } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';

export const remove = mutation({
  args: {
    designChatId: v.id('designChats'),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const chat = await ctx.db.get('designChats', args.designChatId);

    if (!chat || chat.userId !== user._id) {
      throw new Error('The design chat was not found');
    }

    const jobs = await ctx.db
      .query('designJobs')
      .withIndex('by_designChatId_and_createdAt', (index) =>
        index.eq('designChatId', chat._id),
      )
      .take(10);

    if (
      jobs.some((job) => job.status === 'queued' || job.status === 'running')
    ) {
      throw new Error('Cancel the active design run before deleting its chat');
    }

    const [roomImages, designs, notifications] = await Promise.all([
      ctx.db
        .query('roomImages')
        .withIndex('by_designChatId', (index) =>
          index.eq('designChatId', chat._id),
        )
        .take(10),
      ctx.db
        .query('designs')
        .withIndex('by_designChatId', (index) =>
          index.eq('designChatId', chat._id),
        )
        .take(10),
      ctx.db
        .query('notifications')
        .withIndex('by_designChatId', (index) =>
          index.eq('designChatId', chat._id),
        )
        .take(20),
    ]);
    const storageIds = new Set([
      ...roomImages.map((roomImage) => roomImage.storageId),
      ...jobs.flatMap((job) => (job.render ? [job.render.imageStorageId] : [])),
      ...designs.map((design) => design.finalImageStorageId),
    ]);

    for (const storageId of storageIds) {
      await ctx.storage.delete(storageId);
    }

    for (const notification of notifications) {
      await ctx.db.delete('notifications', notification._id);
    }

    for (const design of designs) {
      await ctx.db.delete('designs', design._id);
    }

    for (const job of jobs) {
      await ctx.db.delete('designJobs', job._id);
    }

    for (const roomImage of roomImages) {
      await ctx.db.delete('roomImages', roomImage._id);
    }

    if (
      user.activeDesignJobId &&
      jobs.some((job) => job._id === user.activeDesignJobId)
    ) {
      await ctx.db.patch(user._id, { activeDesignJobId: undefined });
    }

    await ctx.db.delete('designChats', chat._id);
    return null;
  },
});
