import {
  paginationOptsValidator,
  paginationResultValidator,
} from 'convex/server';
import { v } from 'convex/values';
import { query } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';

const iterationValidator = v.object({
  _id: v.id('designs'),
  versionNumber: v.number(),
  parentDesignId: v.optional(v.id('designs')),
  request: v.string(),
  imageUrl: v.union(v.string(), v.null()),
});

/** Paginates the whole design family, including branches made from older
 * versions. Ownership is checked before resolving any stored image URL. */
export const list = query({
  args: {
    rootDesignId: v.id('designs'),
    paginationOpts: paginationOptsValidator,
  },
  returns: paginationResultValidator(iterationValidator),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const root = await ctx.db.get('designs', args.rootDesignId);
    if (!root || root.userId !== user._id) throw new Error('Design not found');
    const result = await ctx.db
      .query('designs')
      .withIndex('by_userId_and_rootDesignId', (q) =>
        q.eq('userId', user._id).eq('rootDesignId', root._id),
      )
      .order('desc')
      .paginate(args.paginationOpts);
    return {
      ...result,
      page: await Promise.all(
        result.page.map(async (design) => ({
          _id: design._id,
          versionNumber: design.versionNumber ?? 1,
          parentDesignId: design.parentDesignId,
          request: design.refinementRequest ?? 'Original design',
          imageUrl: await ctx.storage.getUrl(design.finalImageStorageId),
        })),
      ),
    };
  },
});
