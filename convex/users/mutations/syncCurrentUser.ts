import { v } from 'convex/values';

import { mutation } from '../../_generated/server';
import { getUserByTokenIdentifier } from '../functions/getUserByTokenIdentifier';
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
    const existingUser = await getUserByTokenIdentifier(
      ctx,
      identity.tokenIdentifier,
    );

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

      if (profileChanged || existingUser.role === undefined) {
        await ctx.db.patch(existingUser._id, {
          ...profile,
          role: existingUser.role ?? 'user',
        });
      }

      return existingUser._id;
    }

    return await ctx.db.insert('users', {
      tokenIdentifier: identity.tokenIdentifier,
      role: 'user',
      ...profile,
    });
  },
});
