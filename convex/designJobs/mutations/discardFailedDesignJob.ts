import { v } from 'convex/values';

import { mutation } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';
import { clearActiveDesignJob } from '../functions/findActiveDesignJob';
import { deleteOwnedRoomPhoto } from '../../roomPhotoUploads/functions/deleteOwnedRoomPhoto';

export const discard = mutation({
  args: {
    designJobId: v.id('designJobs'),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const job = await ctx.db.get('designJobs', args.designJobId);

    if (!job || job.userId !== user._id) {
      throw new Error('Design job not found');
    }

    if (job.status !== 'failed') {
      throw new Error('Only a failed design can be discarded');
    }

    await clearActiveDesignJob(ctx, user._id, job._id);
    if (!job.refinement)
      await deleteOwnedRoomPhoto(
        ctx,
        job.originalImageStorageId,
        user._id,
        job._id,
      );
    await ctx.db.delete(job._id);

    return null;
  },
});
