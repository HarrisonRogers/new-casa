import { v } from 'convex/values';

import { internal } from '../../_generated/api';
import { internalMutation } from '../../_generated/server';

const pollIntervalMs = 15_000;
const maximumGenerationMs = 30 * 60_000;

/**
 * Monitors the scheduled step and schedules the next Gateway status check.
 * Marks failed or timed-out jobs as failed without retrying the failed step.
 */
export const advance = internalMutation({
  args: {
    flythroughId: v.id('roomFlythroughs'),
    scheduledFunctionId: v.optional(v.id('_scheduled_functions')),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const flythrough = await ctx.db.get('roomFlythroughs', args.flythroughId);

    if (
      !flythrough ||
      flythrough.status !== 'running' ||
      flythrough.scheduledFunctionId !== args.scheduledFunctionId
    ) {
      return null;
    }

    const previousStep = flythrough.scheduledFunctionId
      ? await ctx.db.system.get(
          '_scheduled_functions',
          flythrough.scheduledFunctionId,
        )
      : null;

    if (flythrough.videoStorageId && flythrough.videoMediaType) {
      // Saving the storage ID already scheduled finalization atomically.
      return null;
    }

    // Checking an in-progress action does not submit another generation.
    if (
      previousStep?.state.kind === 'pending' ||
      previousStep?.state.kind === 'inProgress'
    ) {
      await ctx.scheduler.runAfter(
        pollIntervalMs,
        internal.roomFlythroughs.mutations.advanceFlythrough.advance,
        args,
      );
      return null;
    }

    const previousStepFailed =
      Boolean(flythrough.scheduledFunctionId) &&
      previousStep?.state.kind !== 'success';
    const missingOperation =
      (Boolean(flythrough.scheduledFunctionId) ||
        flythrough.savingRetryStartedAt !== undefined) &&
      flythrough.gatewayOperationJson === undefined;
    const timedOut =
      Date.now() -
        (flythrough.savingRetryStartedAt ?? flythrough._creationTime) >=
      maximumGenerationMs;

    if (timedOut || previousStepFailed || missingOperation) {
      await ctx.db.patch(flythrough._id, {
        status: 'failed',
        errorMessage: timedOut
          ? 'This flythrough took too long to complete. Please try again.'
          : 'This flythrough could not be completed. No automatic retry was made.',
        updatedAt: Date.now(),
      });
      return null;
    }

    const scheduledFunctionId = await ctx.scheduler.runAfter(
      0,
      internal.roomFlythroughs.actions.generateFlythrough.generate,
      { flythroughId: flythrough._id },
    );

    await ctx.db.patch(flythrough._id, {
      scheduledFunctionId,
    });

    // Schedule the next check in the same transaction as this action, rather
    // than relying on the action staying alive long enough to schedule it.
    await ctx.scheduler.runAfter(
      pollIntervalMs,
      internal.roomFlythroughs.mutations.advanceFlythrough.advance,
      { flythroughId: flythrough._id, scheduledFunctionId },
    );

    return null;
  },
});
