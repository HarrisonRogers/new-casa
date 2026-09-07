import type { Id } from '../../_generated/dataModel';
import type { QueryCtx } from '../../_generated/server';
import { requireStyleOwner } from './requireStyleOwner';

/** Resolve ownership and copy saved content inside the job-start transaction.
 * Generation never looks up the live style, so editing/deleting it cannot change retries. */
export async function resolveStyleSnapshot(
  ctx: Pick<QueryCtx, 'db'>,
  userId: Id<'users'>,
  styleId?: Id<'customStyles'>,
) {
  if (!styleId) return undefined;
  const { revision, name, description, palette, materials, mood, prompt } =
    await requireStyleOwner(ctx, userId, styleId);
  return { revision, name, description, palette, materials, mood, prompt };
}
