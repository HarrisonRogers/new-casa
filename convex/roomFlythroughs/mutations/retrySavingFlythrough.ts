import { v } from 'convex/values';

import { internal } from '../../_generated/api';
import { mutation } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';
import { canRetryFlythroughSaving } from '../functions/canRetryFlythroughSaving';

/**
 * Lets the owner retry saving a failed flythrough using its existing file or job.
 * Enforces one active flythrough per user and never schedules a new generation.
 */
export const retry = mutation({
  args: { flythroughId: v.id('roomFlythroughs') },
  returns: v.id('roomFlythroughs'),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const flythrough = await ctx.db.get('roomFlythroughs', args.flythroughId);
    if (!flythrough || flythrough.userId !== user._id) {
      throw new Error('Flythrough not found');
    }

    // A double click or an ambiguous response must not start another operation.
    if (flythrough.status === 'running' || flythrough.status === 'completed') {
      return flythrough._id;
    }
    if (!canRetryFlythroughSaving(flythrough)) {
      throw new Error('There is no existing video job available to recover.');
    }

    const activeFlythrough = await ctx.db
      .query('roomFlythroughs')
      .withIndex('by_userId_and_status', (index) =>
        index.eq('userId', user._id).eq('status', 'running'),
      )
      .unique();
    if (activeFlythrough) {
      throw new Error(
        'Wait for your current flythrough to finish before retrying saving.',
      );
    }

    const metadata = flythrough.videoStorageId
      ? await ctx.db.system.get('_storage', flythrough.videoStorageId)
      : null;
    const hasSavedVideo = Boolean(
      metadata &&
      metadata.size > 0 &&
      flythrough.videoMediaType &&
      metadata.contentType === flythrough.videoMediaType,
    );
    if (
      !hasSavedVideo &&
      (!flythrough.gatewayOperationJson ||
        !flythrough.gatewayModel ||
        flythrough.gatewayGenerationFailed)
    ) {
      throw new Error(
        'The saved video is unavailable and its original job cannot be recovered.',
      );
    }

    const now = Date.now();
    await ctx.db.patch(flythrough._id, {
      status: 'running',
      errorMessage: undefined,
      scheduledFunctionId: undefined,
      savingRetryStartedAt: now,
      videoStorageId: hasSavedVideo ? flythrough.videoStorageId : undefined,
      videoMediaType: hasSavedVideo ? flythrough.videoMediaType : undefined,
      updatedAt: now,
    });

    if (
      hasSavedVideo &&
      flythrough.videoStorageId &&
      flythrough.videoMediaType
    ) {
      await ctx.scheduler.runAfter(
        0,
        internal.roomFlythroughs.mutations.finishFlythrough.finish,
        {
          flythroughId: flythrough._id,
          result: {
            kind: 'success',
            videoStorageId: flythrough.videoStorageId,
            videoMediaType: flythrough.videoMediaType,
          },
        },
      );
    } else {
      await ctx.scheduler.runAfter(
        0,
        internal.roomFlythroughs.mutations.advanceFlythrough.advance,
        { flythroughId: flythrough._id },
      );
    }

    return flythrough._id;
  },
});
