import { type MutationCtx } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';

export async function requireDesignOwner(ctx: MutationCtx) {
  return await requireCurrentUser(ctx);
}
