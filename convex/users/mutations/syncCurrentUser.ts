import { v } from 'convex/values';

import { mutation } from '../../_generated/server';
import { requireUserIdentity } from '../functions/requireUserIdentity';

export const sync = mutation({
  args: {
    email: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
    name: v.optional(v.string()),
  },
  returns: v.id('users'),
  handler: async (ctx, args) => {
    const identity = await requireUserIdentity(ctx);
    const existingUser = await ctx.db
      .query('users')
      .withIndex('by_tokenIdentifier', (query) =>
        query.eq('tokenIdentifier', identity.tokenIdentifier),
      )
      .unique();

    const now = Date.now();
    const profile = {
      clerkUserId: identity.subject,
      name: args.name ?? identity.name,
      email: args.email ?? identity.email,
      imageUrl: args.imageUrl ?? identity.pictureUrl,
      updatedAt: now,
    };

    if (existingUser) {
      const profileChanged =
        existingUser.clerkUserId !== profile.clerkUserId ||
        existingUser.name !== profile.name ||
        existingUser.email !== profile.email ||
        existingUser.imageUrl !== profile.imageUrl;

      if (profileChanged) {
        await ctx.db.patch(existingUser._id, profile);
      }

      return existingUser._id;
    }

    return await ctx.db.insert('users', {
      tokenIdentifier: identity.tokenIdentifier,
      ...profile,
    });
  },
});
