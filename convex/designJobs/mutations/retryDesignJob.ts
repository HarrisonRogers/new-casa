import { v } from 'convex/values';

import { internal } from '../../_generated/api';
import { mutation } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';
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

    if (job.status !== 'failed') {
      throw new Error('Only a failed design can be retried');
    }

    if (job.failureCode === 'invalidRoomPhoto') {
      throw new Error('Choose another room photo before trying again');
    }

    const activeJob = await findActiveDesignJob(ctx, user);

    if (activeJob) {
      throw new Error('Another design is already running');
    }

    await ctx.db.patch(job._id, {
      status: 'running',
      failureCode: undefined,
      errorMessage: undefined,
      updatedAt: Date.now(),
    });
    await setActiveDesignJob(ctx, user._id, job._id);
    await ctx.scheduler.runAfter(
      0,
      internal.designJobs.actions.generateDesign.generate,
      { designJobId: job._id },
    );

    return null;
  },
});
