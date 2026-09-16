import { v } from 'convex/values';
import { changeFlexibilityValidator } from '../../schema/users';

import { resolveStyleSnapshot } from '../../customStyles/functions/resolveStyleSnapshot';
import { validateDesignJobRequest } from '../../../shared/designJobRequest';
import { env, mutation } from '../../_generated/server';
import { countryValidator, designCategoryValidator } from '../../schema/shared';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';
import {
  findActiveDesignJob,
  setActiveDesignJob,
} from '../functions/findActiveDesignJob';

/** Validates the design request and returns either the user's active job or the authenticated upload endpoint. */
export const prepare = mutation({
  args: {
    category: v.optional(designCategoryValidator),
    changeFlexibility: v.optional(changeFlexibilityValidator),
    brief: v.string(),
    region: countryValidator,
    budget: v.number(),
    styleName: v.optional(v.string()),
    customStyleId: v.optional(v.id('customStyles')),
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
    await resolveStyleSnapshot(ctx, user._id, args.customStyleId);

    if (user.activeDesignJobId) {
      await ctx.db.patch(user._id, { activeDesignJobId: undefined });
    }

    return {
      kind: 'upload' as const,
      uploadUrl: `${env.CONVEX_SITE_URL}/room-photo`,
    };
  },
});
