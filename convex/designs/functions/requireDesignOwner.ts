import { type MutationCtx } from '../../_generated/server';
import { getUserByTokenIdentifier } from '../../users/functions/getUserByTokenIdentifier';
import { requireUserIdentity } from '../../users/functions/requireUserIdentity';

export async function requireDesignOwner(ctx: MutationCtx) {
  const identity = await requireUserIdentity(ctx);
  const user = await getUserByTokenIdentifier(ctx, identity.tokenIdentifier);

  if (!user) {
    throw new Error('The authenticated user has not been synced');
  }

  return user;
}
