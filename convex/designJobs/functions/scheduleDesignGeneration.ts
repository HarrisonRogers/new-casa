import { internal } from '../../_generated/api';
import type { Doc } from '../../_generated/dataModel';
import type { MutationCtx } from '../../_generated/server';

/** Schedule each generation attempt and its recovery together. The timestamp
 * lets completion and expiry ignore stale workers after a timeout or retry. */
export async function scheduleDesignGeneration(
  ctx: MutationCtx,
  job: Pick<Doc<'designJobs'>, '_id' | 'updatedAt'>,
) {
  await ctx.scheduler.runAfter(
    0,
    internal.designJobs.actions.generateDesign.generate,
    { designJobId: job._id, expectedUpdatedAt: job.updatedAt },
  );
  await ctx.scheduler.runAfter(
    6 * 60 * 1000,
    internal.designJobs.mutations.expireDesignJob.expire,
    { designJobId: job._id, startedAt: job.updatedAt },
  );
}
