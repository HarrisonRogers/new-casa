import { v } from 'convex/values';

import { query } from '../../_generated/server';
import { requireUserIdentity } from '../functions/requireUserIdentity';

export const get = query({
  args: {},
  returns: v.union(
    v.null(),
    v.object({
      _id: v.id('users'),
      _creationTime: v.number(),
      name: v.optional(v.string()),
      email: v.optional(v.string()),
      imageUrl: v.optional(v.string()),
      createdAt: v.number(),
      updatedAt: v.number(),
    }),
  ),
  handler: async (ctx) => {
    const identity = await requireUserIdentity(ctx);
    const user = await ctx.db
      .query('users')
      .withIndex('by_tokenIdentifier', (index) =>
        index.eq('tokenIdentifier', identity.tokenIdentifier),
      )
      .unique();

    if (!user) {
      return null;
    }

    return {
      _id: user._id,
      _creationTime: user._creationTime,
      name: user.name,
      email: user.email,
      imageUrl: user.imageUrl,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  },
});
