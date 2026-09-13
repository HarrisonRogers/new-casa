import { v } from 'convex/values';
import { query } from '../../_generated/server';
import { designJobStatusValidator } from '../../schema/designJobs';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';

export const get = query({
  args: { rootDesignId: v.id('designs') },
  returns: v.union(
    v.null(),
    v.object({
      _id: v.id('designJobs'),
      status: designJobStatusValidator,
      request: v.string(),
      sourceDesignId: v.id('designs'),
      designId: v.optional(v.id('designs')),
      errorMessage: v.optional(v.string()),
    }),
  ),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const job = await ctx.db
      .query('designJobs')
      .withIndex('by_userId_and_refinementRootDesignId', (q) =>
        q
          .eq('userId', user._id)
          .eq('refinement.rootDesignId', args.rootDesignId),
      )
      .order('desc')
      .first();
    if (!job?.refinement) return null;
    return {
      _id: job._id,
      status: job.status,
      request: job.refinement.request,
      sourceDesignId: job.refinement.sourceDesignId,
      designId: job.designId,
      errorMessage: job.errorMessage,
    };
  },
});
