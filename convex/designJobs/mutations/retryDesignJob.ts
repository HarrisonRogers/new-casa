import { v } from 'convex/values';

import { internal } from '../../_generated/api';
import { mutation } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';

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

    await ctx.db.patch(job._id, {
      status: 'running',
      errorMessage: undefined,
      updatedAt: Date.now(),
    });
    await ctx.scheduler.runAfter(
      0,
      internal.designJobs.actions.generateDesign.generate,
      { designJobId: job._id },
    );

    return null;
  },
});
