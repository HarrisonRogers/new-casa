import {
  paginationOptsValidator,
  paginationResultValidator,
} from 'convex/server';
import { query } from '../../_generated/server';
import schema from '../../schema';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';

export const list = query({
  args: { paginationOpts: paginationOptsValidator },
  returns: paginationResultValidator(schema.doc('customStyles')),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    return await ctx.db
      .query('customStyles')
      .withIndex('by_userId_and_updatedAt', (q) => q.eq('userId', user._id))
      .order('desc')
      .paginate(args.paginationOpts);
  },
});
