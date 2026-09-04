import { v } from 'convex/values';

import { internal } from '../../_generated/api';
import { internalMutation } from '../../_generated/server';
import { flythroughVideoMediaTypeValidator } from '../../schema/roomFlythroughs';

/**
 * Validates an uploaded video, records its storage ID, and schedules completion
 * in one transaction. Keeps the first saved file and removes redundant uploads.
 */
export const save = internalMutation({
  args: {
    flythroughId: v.id('roomFlythroughs'),
    videoStorageId: v.id('_storage'),
    videoMediaType: flythroughVideoMediaTypeValidator,
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const flythrough = await ctx.db.get('roomFlythroughs', args.flythroughId);

    if (!flythrough || flythrough.status !== 'running') {
      if (flythrough?.videoStorageId !== args.videoStorageId) {
        await ctx.storage.delete(args.videoStorageId);
      }
      return null;
    }

    // An ambiguous response may cause the same upload to be saved twice.
    // Keep the first recorded file and only remove redundant uploads.
    if (flythrough.videoStorageId) {
      if (flythrough.videoStorageId !== args.videoStorageId) {
        await ctx.storage.delete(args.videoStorageId);
      }
      return null;
    }

    const metadata = await ctx.db.system.get('_storage', args.videoStorageId);
    if (
      !metadata ||
      metadata.size === 0 ||
      metadata.contentType !== args.videoMediaType
    ) {
      throw new Error(
        'The uploaded flythrough video is unavailable or invalid',
      );
    }

    await ctx.db.patch(flythrough._id, {
      videoStorageId: args.videoStorageId,
      videoMediaType: args.videoMediaType,
      updatedAt: Date.now(),
    });

    // Commit the storage reference and durable finalization together, so
    // completing the saved file does not require another Gateway call.
    await ctx.scheduler.runAfter(
      0,
      internal.roomFlythroughs.mutations.finishFlythrough.finish,
      {
        flythroughId: flythrough._id,
        result: {
          kind: 'success',
          videoStorageId: args.videoStorageId,
          videoMediaType: args.videoMediaType,
        },
      },
    );

    return null;
  },
});
