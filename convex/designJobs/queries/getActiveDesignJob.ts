import { v } from 'convex/values';

import { query } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';
import { findActiveDesignJob } from '../functions/findActiveDesignJob';

export const get = query({
  args: {},
  returns: v.union(v.id('designJobs'), v.null()),
  handler: async (ctx) => {
    const user = await requireCurrentUser(ctx);
    const activeJob = await findActiveDesignJob(ctx, user._id);

    return activeJob?._id ?? null;
  },
});
