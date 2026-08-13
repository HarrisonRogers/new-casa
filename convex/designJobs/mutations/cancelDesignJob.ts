import { cancel, type WorkflowId } from '@convex-dev/workflow';
import { v } from 'convex/values';

import { components } from '../../_generated/api';
import { mutation } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';

export const cancelJob = mutation({
  args: {
    designJobId: v.id('designJobs'),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const job = await ctx.db.get('designJobs', args.designJobId);

    if (!job || job.userId !== user._id) {
      throw new Error('The design job was not found');
    }

    if (job.status !== 'queued' && job.status !== 'running') {
      return null;
    }

    if (job.workflowId) {
      await cancel(ctx, components.workflow, job.workflowId as WorkflowId);
    }

    if (job.render && !job.resultDesignId) {
      await ctx.storage.delete(job.render.imageStorageId);
      await ctx.db.patch(job._id, { render: undefined });
    }

    const now = Date.now();
    await ctx.db.patch(job._id, {
      status: 'cancelled',
      currentStep: 'cancelled',
      progressLabel: 'Design run cancelled',
      updatedAt: now,
      completedAt: now,
    });

    if (user.activeDesignJobId === job._id) {
      await ctx.db.patch(user._id, { activeDesignJobId: undefined });
    }

    return null;
  },
});
