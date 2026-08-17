import { type Doc, type Id } from '../../_generated/dataModel';
import { type MutationCtx, type QueryCtx } from '../../_generated/server';

export async function findActiveDesignJob(
  ctx: MutationCtx | QueryCtx,
  userId: Id<'users'>,
): Promise<Doc<'designJobs'> | null> {
  const runningJob = await ctx.db
    .query('designJobs')
    .withIndex('by_userId_and_status', (index) =>
      index.eq('userId', userId).eq('status', 'running'),
    )
    .first();

  if (runningJob) {
    return runningJob;
  }

  return await ctx.db
    .query('designJobs')
    .withIndex('by_userId_and_status', (index) =>
      index.eq('userId', userId).eq('status', 'queued'),
    )
    .first();
}
