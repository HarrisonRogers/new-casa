import { v } from 'convex/values';
import { internalMutation } from '../../_generated/server';
import { clearActiveDesignJob } from '../functions/findActiveDesignJob';

/** Recovers generations if the worker stops before reporting a result. Completed
 * jobs and later retries are left untouched. */
export const expire = internalMutation({
  args: { designJobId: v.id('designJobs'), startedAt: v.number() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const job = await ctx.db.get('designJobs', args.designJobId);
    if (!job || job.status !== 'running' || job.updatedAt !== args.startedAt)
      return null;
    await ctx.db.patch(job._id, {
      status: 'failed',
      errorMessage: job.refinement
        ? 'This edit took too long. Your request and previous versions are saved; please try again.'
        : 'This design took too long. Your space photo is saved, so you can try again.',
      updatedAt: Date.now(),
    });
    await clearActiveDesignJob(ctx, job.userId, job._id);
    return null;
  },
});
