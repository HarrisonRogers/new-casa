import { v } from 'convex/values';

import { mutation } from '../../_generated/server';
import {
  changeFlexibilityValidator,
  countryValidator,
} from '../../schema/users';
import { requireUserIdentity } from '../functions/requireUserIdentity';

const minimumAverageRoomBudget = 100;
const maximumAverageRoomBudget = 100_000;

export const complete = mutation({
  args: {
    country: countryValidator,
    averageRoomBudget: v.number(),
    changeFlexibility: changeFlexibilityValidator,
  },
  returns: v.id('users'),
  handler: async (ctx, args) => {
    const identity = await requireUserIdentity(ctx);
    const user = await ctx.db
      .query('users')
      .withIndex('by_tokenIdentifier', (query) =>
        query.eq('tokenIdentifier', identity.tokenIdentifier),
      )
      .unique();

    if (!user) {
      throw new Error(
        'Your account is still being prepared. Please try again.',
      );
    }

    const hasValidBudget =
      Number.isFinite(args.averageRoomBudget) &&
      args.averageRoomBudget >= minimumAverageRoomBudget &&
      args.averageRoomBudget <= maximumAverageRoomBudget;

    if (!hasValidBudget) {
      throw new Error('Enter a valid average room budget.');
    }

    const now = Date.now();

    await ctx.db.patch(user._id, {
      country: args.country,
      averageRoomBudget: args.averageRoomBudget,
      budgetMin: undefined,
      budgetMax: undefined,
      changeFlexibility: args.changeFlexibility,
      onboardingCompletedAt: now,
      updatedAt: now,
    });

    return user._id;
  },
});
