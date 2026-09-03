import { v } from 'convex/values';

import { internalQuery } from '../../_generated/server';
import {
  flythroughCameraPathValidator,
  flythroughStatusValidator,
} from '../../schema/roomFlythroughs';

const generationInputValidator = v.object({
  status: flythroughStatusValidator,
  cameraPath: flythroughCameraPathValidator,
  duration: v.number(),
  designTitle: v.string(),
  imageUrl: v.union(v.string(), v.null()),
});

export const get = internalQuery({
  args: {
    flythroughId: v.id('roomFlythroughs'),
  },
  returns: v.union(generationInputValidator, v.null()),
  handler: async (ctx, args) => {
    const flythrough = await ctx.db.get('roomFlythroughs', args.flythroughId);

    if (!flythrough) {
      return null;
    }

    const design = await ctx.db.get('designs', flythrough.designId);

    if (!design || design.userId !== flythrough.userId) {
      return null;
    }

    return {
      status: flythrough.status,
      cameraPath: flythrough.cameraPath,
      duration: flythrough.duration,
      designTitle: design.title,
      imageUrl: await ctx.storage.getUrl(design.finalImageStorageId),
    };
  },
});
