import { v } from 'convex/values';

import { internalMutation } from '../../_generated/server';
import { requireBoundedText } from '../../../shared/boundedText';

export const record = internalMutation({
  args: {
    designJobId: v.id('designJobs'),
    title: v.string(),
    summary: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    requireBoundedText(args.title, 'design title', 1, 160);
    requireBoundedText(args.summary, 'design summary', 1, 4_000);

    const job = await ctx.db.get('designJobs', args.designJobId);

    if (!job) {
      throw new Error('Design job not found');
    }

    if (!job.projectMetadata) {
      await ctx.db.patch(job._id, {
        projectMetadata: {
          title: args.title,
          summary: args.summary,
        },
        updatedAt: Date.now(),
      });
    }

    return null;
  },
});
