import { v } from 'convex/values';

import { internalQuery } from '../../_generated/server';
import {
  designJobProjectMetadataValidator,
  designJobRenderedImageValidator,
} from '../../schema/designJobs';
import { countryValidator, imageMediaTypeValidator } from '../../schema/shared';

export const get = internalQuery({
  args: {
    designJobId: v.id('designJobs'),
  },
  returns: v.object({
    brief: v.string(),
    region: countryValidator,
    budget: v.number(),
    styleName: v.optional(v.string()),
    originalImageStorageId: v.id('_storage'),
    originalImageMediaType: imageMediaTypeValidator,
    projectMetadata: v.optional(designJobProjectMetadataValidator),
    renderedImage: v.optional(designJobRenderedImageValidator),
  }),
  handler: async (ctx, args) => {
    const job = await ctx.db.get('designJobs', args.designJobId);

    if (!job) {
      throw new Error('Design job not found');
    }

    return {
      brief: job.brief,
      region: job.region,
      budget: job.budget,
      styleName: job.styleName,
      originalImageStorageId: job.originalImageStorageId,
      originalImageMediaType: job.originalImageMediaType,
      projectMetadata: job.projectMetadata,
      renderedImage: job.renderedImage,
    };
  },
});
