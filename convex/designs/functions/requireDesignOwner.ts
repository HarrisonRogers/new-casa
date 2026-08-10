import { type MutationCtx } from '../../_generated/server';

export async function requireDesignOwner(ctx: MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();

  if (!identity) {
    throw new Error('Not authenticated');
  }

  const user = await ctx.db
    .query('users')
    .withIndex('by_tokenIdentifier', (query) =>
      query.eq('tokenIdentifier', identity.tokenIdentifier),
    )
    .unique();

  if (!user) {
    throw new Error('The authenticated user has not been synced');
  }

  return user;
}
