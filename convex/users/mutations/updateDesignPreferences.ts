import { v } from 'convex/values';

import { mutation } from '../../_generated/server';
import {
  changeFlexibilityValidator,
  countryValidator,
} from '../../schema/users';
import { getUserByTokenIdentifier } from '../functions/getUserByTokenIdentifier';
import { requireUserIdentity } from '../functions/requireUserIdentity';

import { saveDesignPreferences } from '../functions/saveDesignPreferences';

export const update = mutation({
  args: {
    country: countryValidator,
    averageRoomBudget: v.number(),
    changeFlexibility: changeFlexibilityValidator,
  },
  returns: v.id('users'),
  handler: async (ctx, args) => {
    const identity = await requireUserIdentity(ctx);
    const user = await getUserByTokenIdentifier(ctx, identity.tokenIdentifier);

    if (!user) {
      throw new Error(
        'Your account is still being prepared. Please try again.',
      );
    }

    await saveDesignPreferences(ctx, user._id, args);

    return user._id;
  },
});
