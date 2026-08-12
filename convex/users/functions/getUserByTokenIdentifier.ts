import { type Doc } from '../../_generated/dataModel';
import { type MutationCtx, type QueryCtx } from '../../_generated/server';

export async function getUserByTokenIdentifier(
  ctx: MutationCtx | QueryCtx,
  tokenIdentifier: string,
): Promise<Doc<'users'> | null> {
  return await ctx.db
    .query('users')
    .withIndex('by_tokenIdentifier', (index) =>
      index.eq('tokenIdentifier', tokenIdentifier),
    )
    .unique();
}
