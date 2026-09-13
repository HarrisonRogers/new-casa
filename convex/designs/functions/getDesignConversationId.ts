import type { Doc } from '../../_generated/dataModel';
import type { QueryCtx } from '../../_generated/server';

/** The initial generation owns the conversation; refinements only add images. */
export async function getDesignConversationId(
  ctx: QueryCtx,
  design: Doc<'designs'>,
) {
  if (design.conversationId) return design.conversationId;

  const root = design.rootDesignId
    ? await ctx.db.get('designs', design.rootDesignId)
    : design;
  if (!root || root.userId !== design.userId) return undefined;
  if (root.conversationId) return root.conversationId;

  // Existing generated roots already store their initial job ID as the save key.
  // Resolving its type does not read the database, so older library cards avoid
  // a job lookup too. Pre-job designs retain the indexed compatibility fallback.
  const initialJobId = ctx.db.normalizeId('designJobs', root.saveKey);
  if (initialJobId) return initialJobId;

  const job = await ctx.db
    .query('designJobs')
    .withIndex('by_designId', (q) => q.eq('designId', root._id))
    .unique();
  return job?.userId === design.userId ? job._id : undefined;
}
