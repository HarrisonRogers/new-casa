import { v } from 'convex/values';

import { internalQuery } from '../../_generated/server';

export const load = internalQuery({
  args: {
    designJobId: v.id('designJobs'),
  },
  returns: v.any(),
  handler: async (ctx, args) => {
    const job = await ctx.db.get('designJobs', args.designJobId);

    if (!job) {
      throw new Error('The design job was not found');
    }

    if (job.status !== 'queued' && job.status !== 'running') {
      throw new Error(`The design job is ${job.status}`);
    }

    const roomImage = await ctx.db.get('roomImages', job.roomImageId);

    if (!roomImage || roomImage.userId !== job.userId) {
      throw new Error('The design job room image was not found');
    }

    const roomImageUrl = await ctx.storage.getUrl(roomImage.storageId);

    if (!roomImageUrl) {
      throw new Error('The design job room image is unavailable');
    }

    return { job, roomImage, roomImageUrl };
  },
});
