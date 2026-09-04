import { v } from 'convex/values';

import { mutation } from '../../_generated/server';
import { requireDesignOwner } from '../functions/requireDesignOwner';
import { deleteOwnedRoomPhoto } from '../../roomPhotoUploads/functions/deleteOwnedRoomPhoto';

export const remove = mutation({
  args: {
    designId: v.id('designs'),
    confirmation: v.literal('delete'),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const owner = await requireDesignOwner(ctx);
    const design = await ctx.db.get('designs', args.designId);

    if (!design || design.userId !== owner._id) {
      throw new Error('Design not found');
    }

    const designJob = await ctx.db
      .query('designJobs')
      .withIndex('by_designId', (index) => index.eq('designId', design._id))
      .unique();

    const flythroughs = ctx.db
      .query('roomFlythroughs')
      .withIndex('by_designId', (index) => index.eq('designId', design._id));

    for await (const flythrough of flythroughs) {
      if (flythrough.videoStorageId) {
        await ctx.storage.delete(flythrough.videoStorageId);
      }

      await ctx.db.delete(flythrough._id);
    }

    await ctx.storage.delete(design.finalImageStorageId);

    if (design.originalImageId) {
      await deleteOwnedRoomPhoto(
        ctx,
        design.originalImageId,
        owner._id,
        designJob?._id,
      );
    }

    if (designJob) {
      await ctx.db.delete(designJob._id);
    }

    await ctx.db.delete('designs', design._id);

    return null;
  },
});
