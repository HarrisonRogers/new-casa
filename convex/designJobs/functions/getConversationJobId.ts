import type { Doc } from '../../_generated/dataModel';
import type { QueryCtx } from '../../_generated/server';

/** Resuming a refinement opens the initial generation's conversation. */
export async function getConversationJobId(
  ctx: Pick<QueryCtx, 'db'>,
  job: Doc<'designJobs'>,
) {
  if (!job.refinement) return job._id;
  const initial = await ctx.db
    .query('designJobs')
    .withIndex('by_designId', (q) =>
      q.eq('designId', job.refinement!.rootDesignId),
    )
    .unique();
  return initial?.userId === job.userId ? initial._id : job._id;
}
