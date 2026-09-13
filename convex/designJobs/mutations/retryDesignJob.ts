import { v } from 'convex/values';

import { internal } from '../../_generated/api';
import { mutation } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';
import { scheduleRefinement } from '../functions/scheduleRefinement';
import {
  findActiveDesignJob,
  setActiveDesignJob,
} from '../functions/findActiveDesignJob';

export const retry = mutation({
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

    if (job.refinement) {
      const root = await ctx.db.get('designs', job.refinement.rootDesignId);
      if (!root || root.userId !== user._id)
        throw new Error('Design not found');
    }

    if (job.status !== 'failed') {
      throw new Error('Only a failed design can be retried');
    }

    if (job.failureCode === 'invalidRoomPhoto') {
      throw new Error('Choose another room photo before trying again');
    }

    const activeJob = await findActiveDesignJob(
      ctx,
      user,
      job.refinement?.rootDesignId,
    );

    if (activeJob) {
      throw new Error(
        job.refinement
          ? 'This room already has an edit running'
          : 'Another new room design is already running',
      );
    }

    const updatedAt = Date.now();
    await ctx.db.patch(job._id, {
      status: 'running',
      failureCode: undefined,
      errorMessage: undefined,
      updatedAt,
    });
    if (job.refinement) {
      await scheduleRefinement(ctx, { ...job, updatedAt });
    } else {
      await setActiveDesignJob(ctx, user._id, job._id);
      await ctx.scheduler.runAfter(
        0,
        internal.designJobs.actions.generateDesign.generate,
        { designJobId: job._id },
      );
    }

    return null;
  },
});
