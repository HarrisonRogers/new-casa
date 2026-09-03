import { v } from 'convex/values';

import { internal } from '../../_generated/api';
import { mutation } from '../../_generated/server';
import { flythroughCameraPathValidator } from '../../schema/roomFlythroughs';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';

const flythroughDuration = 5;

export const start = mutation({
  args: {
    designId: v.id('designs'),
    cameraPath: flythroughCameraPathValidator,
  },
  returns: v.id('roomFlythroughs'),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const design = await ctx.db.get('designs', args.designId);

    if (!design || design.userId !== user._id) {
      throw new Error('Design not found');
    }

    const activeFlythrough = await ctx.db
      .query('roomFlythroughs')
      .withIndex('by_userId_and_status', (index) =>
        index.eq('userId', user._id).eq('status', 'running'),
      )
      .unique();

    if (activeFlythrough) {
      return activeFlythrough._id;
    }

    const imageMetadata = await ctx.db.system.get(
      '_storage',
      design.finalImageStorageId,
    );

    if (!imageMetadata || imageMetadata.size === 0) {
      throw new Error('The selected design image is unavailable');
    }

    const now = Date.now();
    const flythroughId = await ctx.db.insert('roomFlythroughs', {
      userId: user._id,
      designId: design._id,
      status: 'running',
      cameraPath: args.cameraPath,
      duration: flythroughDuration,
      resolution: '720p',
      updatedAt: now,
    });

    await ctx.scheduler.runAfter(
      0,
      internal.roomFlythroughs.actions.generateFlythrough.generate,
      { flythroughId },
    );

    return flythroughId;
  },
});
