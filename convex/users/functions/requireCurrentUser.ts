import { type Doc } from '../../_generated/dataModel';
import { type MutationCtx, type QueryCtx } from '../../_generated/server';
import { getUserByTokenIdentifier } from './getUserByTokenIdentifier';
import { requireUserIdentity } from './requireUserIdentity';

export async function requireCurrentUser(
  ctx: MutationCtx | QueryCtx,
): Promise<Doc<'users'>> {
  const identity = await requireUserIdentity(ctx);
  const user = await getUserByTokenIdentifier(ctx, identity.tokenIdentifier);

  if (!user) {
    throw new Error('The authenticated user has not been synced');
  }

  return user;
}
