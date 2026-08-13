import { v } from 'convex/values';

import { query } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';

export const get = query({
  args: {
    designChatId: v.id('designChats'),
  },
  returns: v.any(),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const chat = await ctx.db.get('designChats', args.designChatId);

    if (!chat || chat.userId !== user._id) {
      return null;
    }

    const job = chat.latestJobId
      ? await ctx.db.get('designJobs', chat.latestJobId)
      : null;
    const roomImage = job
      ? await ctx.db.get('roomImages', job.roomImageId)
      : null;

    return {
      chat,
      job,
      roomImageUrl: roomImage
        ? await ctx.storage.getUrl(roomImage.storageId)
        : null,
      generatedImageUrl: job?.render
        ? await ctx.storage.getUrl(job.render.imageStorageId)
        : null,
    };
  },
});
