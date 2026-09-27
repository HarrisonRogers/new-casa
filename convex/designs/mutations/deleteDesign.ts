import { v } from 'convex/values';

import { internal } from '../../_generated/api';
import { mutation } from '../../_generated/server';
import { clearActiveDesignJob } from '../../designJobs/functions/findActiveDesignJob';
import { deleteOwnedRoomPhoto } from '../../roomPhotoUploads/functions/deleteOwnedRoomPhoto';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';
import { requireDesignRoot } from '../functions/requireDesignRoot';

/** Deleting any version removes the whole history. Remove the root and its
 * generation job atomically so late renders cannot recreate the conversation,
 * then clean up its descendants and files in bounded, durable batches. */
export const remove = mutation({
  args: {
    designId: v.id('designs'),
    confirmation: v.literal('delete'),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const owner = await requireCurrentUser(ctx);
    const design = await ctx.db.get('designs', args.designId);
    if (!design || design.userId !== owner._id) {
      throw new Error('Design not found');
    }
    const root = await requireDesignRoot(ctx, design);
    const job = await ctx.db
      .query('designJobs')
      .withIndex('by_designId', (q) => q.eq('designId', root._id))
      .unique();
    if (job && (job.userId !== owner._id || job.refinement)) {
      throw new Error('Design job owner mismatch');
    }

    // The server-written conversation ID survives a missing job record. Upload
    // ownership and its exclusive claim still have to match before deletion.
    const initialJobId = job?._id ?? root.conversationId;
    const originalImageIds = new Set([
      root.originalImageId,
      job?.originalImageStorageId,
    ]);
    for (const originalImageId of originalImageIds) {
      if (originalImageId) {
        await deleteOwnedRoomPhoto(
          ctx,
          originalImageId,
          owner._id,
          initialJobId,
        );
      }
    }
    await ctx.storage.delete(root.finalImageStorageId);
    if (job) {
      await clearActiveDesignJob(ctx, owner._id, job._id);
      await ctx.db.delete(job._id);
    }
    await ctx.db.delete(root._id);
    await ctx.runMutation(
      internal.designs.mutations.deleteDesignHistory.remove,
      {
        rootDesignId: root._id,
        userId: owner._id,
      },
    );
    return null;
  },
});
