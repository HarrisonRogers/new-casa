import { type MutationCtx, type QueryCtx } from '../../_generated/server';

export async function requireUserIdentity(ctx: MutationCtx | QueryCtx) {
  const identity = await ctx.auth.getUserIdentity();

  if (!identity) {
    throw new Error('Not authenticated');
  }

  return identity;
}
