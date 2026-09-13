import { v } from 'convex/values';

import { internal } from '../../_generated/api';
import { internalMutation } from '../../_generated/server';
import { clearActiveDesignJob } from '../../designJobs/functions/findActiveDesignJob';
import { deleteDesignFlythroughs } from '../functions/deleteDesignFlythroughs';

const batchSize = 10;

/** Called only after the owned root is deleted. Drain jobs before versions so
 * late results are discarded by finishDesignJob. Continue large histories in
 * scheduled mutations instead of exceeding a single transaction's limits. */
export const remove = internalMutation({
  args: { rootDesignId: v.id('designs'), userId: v.id('users') },
  returns: v.null(),
  handler: async (ctx, args) => {
    if (await ctx.db.get('designs', args.rootDesignId)) {
      throw new Error('Delete the root design before its history');
    }
    const scheduleNextBatch = async () => {
      await ctx.scheduler.runAfter(
        0,
        internal.designs.mutations.deleteDesignHistory.remove,
        args,
      );
      return null;
    };
    const jobs = await ctx.db
      .query('designJobs')
      .withIndex('by_userId_and_refinementRootDesignId', (q) =>
        q
          .eq('userId', args.userId)
          .eq('refinement.rootDesignId', args.rootDesignId),
      )
      .take(batchSize);
    for (const job of jobs) {
      await clearActiveDesignJob(ctx, args.userId, job._id);
      await ctx.db.delete(job._id);
    }
    if (jobs.length === batchSize) return scheduleNextBatch();

    if (!(await deleteDesignFlythroughs(ctx, args.rootDesignId, args.userId))) {
      return scheduleNextBatch();
    }
    const versions = await ctx.db
      .query('designs')
      .withIndex('by_userId_and_rootDesignId', (q) =>
        q.eq('userId', args.userId).eq('rootDesignId', args.rootDesignId),
      )
      .take(batchSize);
    for (const version of versions) {
      if (!(await deleteDesignFlythroughs(ctx, version._id, args.userId))) {
        return scheduleNextBatch();
      }
      // originalImageId belongs to the root; refinement job inputs point at
      // other versions' final images. Each generated image is deleted here once.
      await ctx.storage.delete(version.finalImageStorageId);
      await ctx.db.delete(version._id);
    }
    return versions.length === batchSize ? scheduleNextBatch() : null;
  },
});
