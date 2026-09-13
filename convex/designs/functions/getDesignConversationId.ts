import type { Doc } from '../../_generated/dataModel';
import type { QueryCtx } from '../../_generated/server';

/** The initial generation owns the conversation; refinements only add images. */
export async function getDesignConversationId(
  ctx: QueryCtx,
  design: Doc<'designs'>,
) {
  const job = await ctx.db
    .query('designJobs')
    .withIndex('by_designId', (q) =>
      q.eq('designId', design.rootDesignId ?? design._id),
    )
    .unique();
  return job?.userId === design.userId ? job._id : undefined;
}
