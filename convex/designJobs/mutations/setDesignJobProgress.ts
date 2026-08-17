import { v } from 'convex/values';

import { internalMutation } from '../../_generated/server';
import { designJobProgressValidator } from '../../schema/designJobs';

export const set = internalMutation({
  args: {
    designJobId: v.id('designJobs'),
    progress: designJobProgressValidator,
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const job = await ctx.db.get('designJobs', args.designJobId);

    if (!job) {
      throw new Error('Design job not found');
    }

    if (job.status === 'completed') {
      return null;
    }

    await ctx.db.patch(job._id, {
      status: 'running',
      progress: args.progress,
      errorMessage: undefined,
      updatedAt: Date.now(),
    });

    return null;
  },
});
