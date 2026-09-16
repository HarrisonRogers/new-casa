import { v } from 'convex/values';

import { internalQuery } from '../../_generated/server';
import schema from '../../schema';
import { changeFlexibilityValidator } from '../../schema/users';
import { getDesignJobChangeFlexibility } from '../functions/getDesignJobChangeFlexibility';

/** Load the job and its owned refinement source in one snapshot so generation
 * does not need a second query to reconstruct the same editing context. */
export const get = internalQuery({
  args: {
    designJobId: v.id('designJobs'),
  },
  returns: v.object({
    job: schema
      .doc('designJobs')
      .extend({ changeFlexibility: changeFlexibilityValidator }),
    source: v.union(schema.doc('designs'), v.null()),
  }),
  handler: async (ctx, args) => {
    const job = await ctx.db.get('designJobs', args.designJobId);

    if (!job) {
      throw new Error('Design job not found');
    }

    const source = job.refinement
      ? await ctx.db.get('designs', job.refinement.sourceDesignId)
      : null;
    return {
      job: { ...job, changeFlexibility: getDesignJobChangeFlexibility(job) },
      source: source?.userId === job.userId ? source : null,
    };
  },
});
