import { v } from 'convex/values';

import { internal } from '../../_generated/api';
import { mutation } from '../../_generated/server';
import { requireDesignOwner } from '../functions/requireDesignOwner';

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

    await ctx.storage.delete(design.finalImageStorageId);

    if (design.originalImageId) {
      await ctx.storage.delete(design.originalImageId);
    }

    if (designJob) {
      await ctx.db.delete(designJob._id);
    }

    await ctx.db.delete('designs', design._id);

    // Votes are separate per-user records. Clear them after the design is gone;
    // the cleanup mutation batches itself to stay within transaction limits.
    await ctx.scheduler.runAfter(
      0,
      internal.designVotes.mutations.deleteDesignVotes.removeForDesign,
      { designId: design._id },
    );

    return null;
  },
});
