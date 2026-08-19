import { v } from 'convex/values';

import { internalQuery } from '../../_generated/server';
import { designJobStatusValidator } from '../../schema/designJobs';
import { countryValidator } from '../../schema/shared';

export const get = internalQuery({
  args: {
    designJobId: v.id('designJobs'),
  },
  returns: v.object({
    status: designJobStatusValidator,
    brief: v.string(),
    region: countryValidator,
    budget: v.number(),
    styleName: v.optional(v.string()),
    originalImageStorageId: v.id('_storage'),
  }),
  handler: async (ctx, args) => {
    const job = await ctx.db.get('designJobs', args.designJobId);

    if (!job) {
      throw new Error('Design job not found');
    }

    return {
      status: job.status,
      brief: job.brief,
      region: job.region,
      budget: job.budget,
      styleName: job.styleName,
      originalImageStorageId: job.originalImageStorageId,
    };
  },
});
