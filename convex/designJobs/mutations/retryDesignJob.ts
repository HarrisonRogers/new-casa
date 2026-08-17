import { restart } from '@convex-dev/workflow';
import { v } from 'convex/values';

import { components } from '../../_generated/api';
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

    if (job.status !== 'failed' || !job.workflowId) {
      throw new Error('Only a failed design can be retried');
    }

    await restart(ctx, components.workflow, job.workflowId, {
      from: 0,
      startAsync: true,
    });
    await ctx.db.patch(job._id, {
      status: 'queued',
      progress: 'queued',
      errorMessage: undefined,
      updatedAt: Date.now(),
    });

    return null;
  },
});
