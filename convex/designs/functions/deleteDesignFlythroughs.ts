import type { Id } from '../../_generated/dataModel';
import type { MutationCtx } from '../../_generated/server';

/** Drain a bounded batch before deleting a version, keeping its ID available
 * for the next cleanup pass. Late video uploads already handle missing jobs. */
export async function deleteDesignFlythroughs(
  ctx: MutationCtx,
  designId: Id<'designs'>,
  userId: Id<'users'>,
) {
  const batchSize = 10;
  const flythroughs = await ctx.db
    .query('roomFlythroughs')
    .withIndex('by_designId', (q) => q.eq('designId', designId))
    .take(batchSize);
  for (const flythrough of flythroughs) {
    if (flythrough.userId !== userId)
      throw new Error('Flythrough owner mismatch');
    if (flythrough.videoStorageId) {
      await ctx.storage.delete(flythrough.videoStorageId);
    }
    await ctx.db.delete(flythrough._id);
  }
  return flythroughs.length < batchSize;
}
