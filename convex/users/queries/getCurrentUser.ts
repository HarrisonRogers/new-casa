import { v } from 'convex/values';

import { query } from '../../_generated/server';
import {
  changeFlexibilityValidator,
  countryValidator,
  userRoleValidator,
} from '../../schema/users';
import { getUserByTokenIdentifier } from '../functions/getUserByTokenIdentifier';
import { requireUserIdentity } from '../functions/requireUserIdentity';

export const get = query({
  args: {},
  returns: v.union(
    v.null(),
    v.object({
      _id: v.id('users'),
      _creationTime: v.number(),
      role: userRoleValidator,
      name: v.optional(v.string()),
      email: v.optional(v.string()),
      imageUrl: v.optional(v.string()),
      country: v.optional(countryValidator),
      averageRoomBudget: v.optional(v.number()),
      changeFlexibility: v.optional(changeFlexibilityValidator),
      onboardingCompletedAt: v.optional(v.number()),
      updatedAt: v.number(),
    }),
  ),
  handler: async (ctx) => {
    const identity = await requireUserIdentity(ctx);
    const user = await getUserByTokenIdentifier(
      ctx,
      identity.tokenIdentifier,
    );

    if (!user) {
      return null;
    }

    return {
      _id: user._id,
      _creationTime: user._creationTime,
      role: user.role ?? 'user',
      name: user.name,
      email: user.email,
      imageUrl: user.imageUrl,
      country: user.country,
      averageRoomBudget: user.averageRoomBudget,
      changeFlexibility: user.changeFlexibility,
      onboardingCompletedAt: user.onboardingCompletedAt,
      updatedAt: user.updatedAt,
    };
  },
});
