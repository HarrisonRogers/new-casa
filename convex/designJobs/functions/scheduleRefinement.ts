import { HOUR, RateLimiter } from '@convex-dev/rate-limiter';
import { ConvexError } from 'convex/values';
import { components, internal } from '../../_generated/api';
import type { Doc } from '../../_generated/dataModel';
import type { MutationCtx } from '../../_generated/server';

const limiter = new RateLimiter(components.rateLimiter, {
  refinements: { kind: 'fixed window', rate: 10, period: HOUR },
});

/** Starting and retrying edits share the same spend limit and timeout guard.
 * The saved attempt timestamp prevents a late image from replacing a retry. */
export async function scheduleRefinement(
  ctx: MutationCtx,
  job: Pick<Doc<'designJobs'>, '_id' | 'userId' | 'updatedAt'>,
) {
  const result = await limiter.limit(ctx, 'refinements', { key: job.userId });
  if (!result.ok)
    throw new ConvexError(
      'You have reached the hourly edit limit. Please try again later.',
    );
  await ctx.scheduler.runAfter(
    0,
    internal.designJobs.actions.generateDesign.generate,
    { designJobId: job._id, expectedUpdatedAt: job.updatedAt },
  );
  await ctx.scheduler.runAfter(
    6 * 60 * 1000,
    internal.designJobs.mutations.expireRefinement.expire,
    { designJobId: job._id, startedAt: job.updatedAt },
  );
}
