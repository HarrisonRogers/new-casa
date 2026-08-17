import { cleanup, vResultValidator, vWorkflowId } from '@convex-dev/workflow';
import { v } from 'convex/values';

import { components } from '../../_generated/api';
import { internalMutation } from '../../_generated/server';

const failureMessage =
  'We could not complete this design. Your room photo is saved, so you can try again.';

export const handle = internalMutation({
  args: {
    workflowId: vWorkflowId,
    result: vResultValidator,
    context: v.object({
      designJobId: v.id('designJobs'),
    }),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const job = await ctx.db.get('designJobs', args.context.designJobId);

    if (!job) {
      return null;
    }

    if (job.designId) {
      await ctx.db.patch(job._id, {
        status: 'completed',
        errorMessage: undefined,
        updatedAt: Date.now(),
      });

      try {
        await cleanup(ctx, components.workflow, args.workflowId);
      } catch (error) {
        console.error('Failed to clean up completed design workflow', error);
      }

      return null;
    }

    if (args.result.kind === 'success') {
      console.error('Design workflow completed without saving a design');
    }

    if (args.result.kind === 'failed') {
      console.error('Design workflow failed', args.result.error);
    }

    await ctx.db.patch(job._id, {
      status: 'failed',
      errorMessage: failureMessage,
      updatedAt: Date.now(),
    });

    return null;
  },
});
