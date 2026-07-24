import { v } from 'convex/values';

import { mutation } from '../../_generated/server';
import { requireUserIdentity } from '../functions/requireUserIdentity';

export const sync = mutation({
  args: {},
  returns: v.id('users'),
  handler: async (ctx) => {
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
      name: identity.name,
      email: identity.email,
      imageUrl: identity.pictureUrl,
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
      createdAt: now,
    });
  },
});
