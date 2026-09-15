import { v } from 'convex/values';
import { designCategoryValidator } from '../../schema/shared';

import { internalQuery } from '../../_generated/server';
import { getFlythroughModel } from '../../designJobs/functions/designAiConfiguration';
import {
  flythroughCameraPathValidator,
  flythroughStatusValidator,
  flythroughVideoMediaTypeValidator,
} from '../../schema/roomFlythroughs';

const generationInputValidator = v.object({
  status: flythroughStatusValidator,
  category: designCategoryValidator,
  cameraPath: flythroughCameraPathValidator,
  duration: v.number(),
  designTitle: v.string(),
  imageUrl: v.union(v.string(), v.null()),
  gatewayModel: v.string(),
  gatewayOperationJson: v.union(v.string(), v.null()),
  videoStorageId: v.union(v.id('_storage'), v.null()),
  videoMediaType: v.union(flythroughVideoMediaTypeValidator, v.null()),
  isSavingRetry: v.boolean(),
});

/**
 * Loads the job state, source image URL, and saved Gateway/storage references
 * for internal actions, after checking that the job and design share an owner.
 */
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
      category: design.category ?? 'interior',
      cameraPath: flythrough.cameraPath,
      duration: flythrough.duration,
      designTitle: design.title,
      imageUrl: await ctx.storage.getUrl(design.finalImageStorageId),
      gatewayModel: flythrough.gatewayModel ?? getFlythroughModel(),
      gatewayOperationJson: flythrough.gatewayOperationJson ?? null,
      videoStorageId: flythrough.videoStorageId ?? null,
      videoMediaType: flythrough.videoMediaType ?? null,
      isSavingRetry: flythrough.savingRetryStartedAt !== undefined,
    };
  },
});
