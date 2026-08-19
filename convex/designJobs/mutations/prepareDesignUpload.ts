import { v } from 'convex/values';

import { validateDesignJobRequest } from '../../../shared/designJobRequest';
import { mutation } from '../../_generated/server';
import { countryValidator, imageMediaTypeValidator } from '../../schema/shared';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';
import {
  findActiveDesignJob,
  setActiveDesignJob,
} from '../functions/findActiveDesignJob';

export const prepare = mutation({
  args: {
    brief: v.string(),
    region: countryValidator,
    budget: v.number(),
    styleName: v.optional(v.string()),
    originalImageBytes: v.number(),
    originalImageMediaType: imageMediaTypeValidator,
  },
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
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const activeJob = await findActiveDesignJob(ctx, user);

    if (activeJob) {
      if (user.activeDesignJobId !== activeJob._id) {
        await setActiveDesignJob(ctx, user._id, activeJob._id);
      }

      return {
        kind: 'active' as const,
        designJobId: activeJob._id,
      };
    }

    validateDesignJobRequest(args);

    if (user.activeDesignJobId) {
      await ctx.db.patch(user._id, { activeDesignJobId: undefined });
    }

    return {
      kind: 'upload' as const,
      uploadUrl: await ctx.storage.generateUploadUrl(),
    };
  },
});
