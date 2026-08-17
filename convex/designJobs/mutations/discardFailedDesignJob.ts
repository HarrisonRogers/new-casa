import { cleanup } from '@convex-dev/workflow';
import { v } from 'convex/values';

import { components } from '../../_generated/api';
import { mutation } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';

export const discard = mutation({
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
      throw new Error('Only a failed design can be discarded');
    }

    if (job.workflowId) {
      await cleanup(ctx, components.workflow, job.workflowId);
    }

    if (job.renderedImage) {
      await ctx.storage.delete(job.renderedImage.finalImageStorageId);
    }

    await ctx.storage.delete(job.originalImageStorageId);
    await ctx.db.delete(job._id);

    return null;
  },
});
