import { v } from 'convex/values';

import { internal } from '../../_generated/api';
import { internalMutation } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';

const uploadLifetimeMs = 60 * 60 * 1000;

/**
 * Records the caller as owner and schedules cleanup for an unused upload.
 * Only called internally after the HTTP handler validates and stores the file.
 */
export const record = internalMutation({
  args: {
    storageId: v.id('_storage'),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const existing = await ctx.db
      .query('roomPhotoUploads')
      .withIndex('by_storageId', (index) =>
        index.eq('storageId', args.storageId),
      )
      .unique();
    if (existing) {
      if (existing.userId !== user._id) throw new Error('Upload not found');
      return null;
    }

    const uploadId = await ctx.db.insert('roomPhotoUploads', {
      userId: user._id,
      storageId: args.storageId,
      expiresAt: Date.now() + uploadLifetimeMs,
    });
    await ctx.scheduler.runAfter(
      uploadLifetimeMs,
      internal.roomPhotoUploads.mutations.removeAbandonedUpload.remove,
      { uploadId },
    );
    return null;
  },
});
