import { v } from 'convex/values';

import { mutation } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';

export const generate = mutation({
  args: {},
  returns: v.string(),
  handler: async (ctx) => {
    await requireCurrentUser(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});
