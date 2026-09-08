import { ConvexError } from 'convex/values';
import type { Id } from '../../_generated/dataModel';
import type { QueryCtx } from '../../_generated/server';

export async function requireStyleOwner(
  ctx: Pick<QueryCtx, 'db'>,
  userId: Id<'users'>,
  styleId: Id<'customStyles'>,
) {
  const style = await ctx.db.get('customStyles', styleId);
  if (!style || style.userId !== userId) {
    throw new ConvexError(
      'This style is no longer available. Choose another style.',
    );
  }
  return style;
}
