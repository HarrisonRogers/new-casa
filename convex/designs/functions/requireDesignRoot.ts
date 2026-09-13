import type { Doc } from '../../_generated/dataModel';
import type { QueryCtx } from '../../_generated/server';

/** Deletion removes the root first. Remaining versions cannot start new work
 * while the rest of their history is being cleaned up in batches. */
export async function requireDesignRoot(
  ctx: Pick<QueryCtx, 'db'>,
  design: Doc<'designs'>,
) {
  const root = design.rootDesignId
    ? await ctx.db.get('designs', design.rootDesignId)
    : design;
  if (!root || root.userId !== design.userId || root.rootDesignId) {
    throw new Error('Design not found');
  }
  return root;
}
