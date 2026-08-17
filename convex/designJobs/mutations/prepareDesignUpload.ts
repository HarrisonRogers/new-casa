import { v } from 'convex/values';

import { mutation } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';
import { findActiveDesignJob } from '../functions/findActiveDesignJob';

export const prepare = mutation({
  args: {},
  returns: v.union(
    v.object({
      kind: v.literal('active'),
      designJobId: v.id('designJobs'),
    }),
    v.object({
      kind: v.literal('upload'),
      uploadUrl: v.string(),
    }),
  ),
  handler: async (ctx) => {
    const user = await requireCurrentUser(ctx);
    const activeJob = await findActiveDesignJob(ctx, user._id);

    if (activeJob) {
      return {
        kind: 'active' as const,
        designJobId: activeJob._id,
      };
    }

    return {
      kind: 'upload' as const,
      uploadUrl: await ctx.storage.generateUploadUrl(),
    };
  },
});
