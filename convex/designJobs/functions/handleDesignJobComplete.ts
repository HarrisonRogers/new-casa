import { vResultValidator } from '@convex-dev/workpool';
import { vWorkflowId } from '@convex-dev/workflow';
import { v } from 'convex/values';

import { internalMutation } from '../../_generated/server';

export const handle = internalMutation({
  args: {
    workflowId: vWorkflowId,
    result: vResultValidator,
    context: v.object({ designJobId: v.id('designJobs') }),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const job = await ctx.db.get('designJobs', args.context.designJobId);

    if (!job || job.status === 'completed' || job.status === 'cancelled') {
      return null;
    }

    const now = Date.now();
    const status = args.result.kind === 'canceled' ? 'cancelled' : 'failed';
    const errorSummary =
      args.result.kind === 'failed'
        ? String(args.result.error).slice(0, 1_000)
        : undefined;

    if (job.render && !job.resultDesignId) {
      await ctx.storage.delete(job.render.imageStorageId);
      await ctx.db.patch(job._id, { render: undefined });
    }

    await ctx.db.patch(job._id, {
      status,
      currentStep: status,
      progressLabel:
        status === 'cancelled'
          ? 'Design run cancelled'
          : 'The design run could not finish',
      errorSummary,
      updatedAt: now,
      completedAt: now,
    });

    const user = await ctx.db.get('users', job.userId);

    if (user?.activeDesignJobId === job._id) {
      await ctx.db.patch(user._id, { activeDesignJobId: undefined });
    }

    return null;
  },
});
