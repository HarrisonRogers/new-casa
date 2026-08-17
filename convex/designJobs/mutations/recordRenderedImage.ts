import { v } from 'convex/values';

import { internalMutation } from '../../_generated/server';
import { imageMediaTypeValidator } from '../../schema/shared';
import { requireBoundedText } from '../../../shared/boundedText';

export const record = internalMutation({
  args: {
    designJobId: v.id('designJobs'),
    finalImageStorageId: v.id('_storage'),
    finalImageMediaType: imageMediaTypeValidator,
    imageAlt: v.string(),
    prompt: v.string(),
    warnings: v.array(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    validateRenderedImage(args);

    const job = await ctx.db.get('designJobs', args.designJobId);

    if (!job) {
      throw new Error('Design job not found');
    }

    if (job.renderedImage) {
      if (job.renderedImage.finalImageStorageId !== args.finalImageStorageId) {
        await ctx.storage.delete(args.finalImageStorageId);
      }

      return null;
    }

    await ctx.db.patch(job._id, {
      renderedImage: {
        finalImageStorageId: args.finalImageStorageId,
        finalImageMediaType: args.finalImageMediaType,
        imageAlt: args.imageAlt,
        prompt: args.prompt,
        warnings: args.warnings,
      },
      updatedAt: Date.now(),
    });

    return null;
  },
});

function validateRenderedImage(args: {
  imageAlt: string;
  prompt: string;
  warnings: string[];
}) {
  requireBoundedText(args.imageAlt, 'image alt text', 1, 500);
  requireBoundedText(args.prompt, 'image prompt', 1, 8_000);

  if (args.warnings.length > 20) {
    throw new Error('The generated image contains too many warnings');
  }

  for (const warning of args.warnings) {
    requireBoundedText(warning, 'image warning', 1, 1_000);
  }
}
