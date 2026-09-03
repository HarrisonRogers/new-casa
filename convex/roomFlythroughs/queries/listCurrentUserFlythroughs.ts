import { v } from 'convex/values';

import { query } from '../../_generated/server';
import { getUserByTokenIdentifier } from '../../users/functions/getUserByTokenIdentifier';
import { requireUserIdentity } from '../../users/functions/requireUserIdentity';
import { roomFlythroughListItemValidator } from '../validators/roomFlythrough';

const maximumFlythroughs = 24;

export const list = query({
  args: {},
  returns: v.array(roomFlythroughListItemValidator),
  handler: async (ctx) => {
    const identity = await requireUserIdentity(ctx);
    const user = await getUserByTokenIdentifier(ctx, identity.tokenIdentifier);

    if (!user) {
      return [];
    }

    const flythroughs = await ctx.db
      .query('roomFlythroughs')
      .withIndex('by_userId_and_updatedAt', (index) =>
        index.eq('userId', user._id),
      )
      .order('desc')
      .take(maximumFlythroughs);

    return await Promise.all(
      flythroughs.map(async (flythrough) => ({
        _id: flythrough._id,
        _creationTime: flythrough._creationTime,
        designId: flythrough.designId,
        status: flythrough.status,
        cameraPath: flythrough.cameraPath,
        duration: flythrough.duration,
        resolution: flythrough.resolution,
        videoUrl: flythrough.videoStorageId
          ? await ctx.storage.getUrl(flythrough.videoStorageId)
          : null,
        videoMediaType: flythrough.videoMediaType ?? null,
        errorMessage: flythrough.errorMessage ?? null,
        updatedAt: flythrough.updatedAt,
      })),
    );
  },
});
