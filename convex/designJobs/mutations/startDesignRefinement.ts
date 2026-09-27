import { ConvexError, v } from 'convex/values';

import { designRefinementSchema } from '../../../shared/designRefinement';
import { mutation } from '../../_generated/server';
import { requireDesignRoot } from '../../designs/functions/requireDesignRoot';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';
import { findActiveDesignJob } from '../functions/findActiveDesignJob';
import { scheduleDesignGeneration } from '../functions/scheduleDesignGeneration';
import { getDesignJobChangeFlexibility } from '../functions/getDesignJobChangeFlexibility';

/** Reuses a saved, owned image and snapshots the editing context. The space's
 * active-edit check and insert are atomic, without blocking a new space generation. */
export const start = mutation({
  args: { designId: v.id('designs'), request: v.string() },
  returns: v.id('designJobs'),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const { request } = designRefinementSchema.parse(args);
    const source = await ctx.db.get('designs', args.designId);
    if (!source || source.userId !== user._id)
      throw new ConvexError('Design not found.');

    const rootDesignId = (await requireDesignRoot(ctx, source))._id;
    const active = await findActiveDesignJob(ctx, user, rootDesignId);
    if (active) {
      if (
        active.refinement?.sourceDesignId === source._id &&
        active.refinement.request === request
      )
        return active._id;
      throw new ConvexError(
        'Wait for this space’s current edit to finish before starting another edit.',
      );
    }

    const image = await ctx.db.system.get(
      '_storage',
      source.finalImageStorageId,
    );
    if (!image || image.size === 0)
      throw new ConvexError(
        'This design image is unavailable. Choose another version.',
      );
    const previousJob = await ctx.db
      .query('designJobs')
      .withIndex('by_designId', (q) => q.eq('designId', source._id))
      .unique();
    const budget = previousJob?.budget ?? user.averageRoomBudget;
    if (!budget)
      throw new ConvexError(
        'Set your space budget in design preferences before editing this design.',
      );

    const updatedAt = Date.now();
    const refinement = {
      sourceDesignId: source._id,
      rootDesignId,
      request,
    };
    const jobId = await ctx.db.insert('designJobs', {
      userId: user._id,
      status: 'running',
      category: source.category ?? 'interior',
      changeFlexibility: getDesignJobChangeFlexibility(
        previousJob,
        user.changeFlexibility,
      ),
      brief: source.concept,
      region: source.region,
      budget,
      styleName: source.styleName,
      customStyleId: source.customStyleId,
      styleSnapshot: source.styleSnapshot,
      originalImageStorageId: source.finalImageStorageId,
      refinement,
      updatedAt,
    });
    await scheduleDesignGeneration(ctx, {
      _id: jobId,
      userId: user._id,
      updatedAt,
      refinement,
    });
    return jobId;
  },
});
