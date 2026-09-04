import { v } from 'convex/values';

import { requireBoundedText } from '../../../shared/boundedText';
import { internalMutation } from '../../_generated/server';
import { flythroughVideoMediaTypeValidator } from '../../schema/roomFlythroughs';

const generationResultValidator = v.union(
  v.object({
    kind: v.literal('success'),
    videoStorageId: v.id('_storage'),
    videoMediaType: flythroughVideoMediaTypeValidator,
  }),
  v.object({
    kind: v.literal('failed'),
    errorMessage: v.string(),
    gatewayGenerationFailed: v.optional(v.boolean()),
  }),
);

/**
 * Marks a flythrough completed or failed while preserving an already saved video.
 * Removes redundant uploads when the job was deleted or already finished.
 */
export const finish = internalMutation({
  args: {
    flythroughId: v.id('roomFlythroughs'),
    result: generationResultValidator,
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const flythrough = await ctx.db.get('roomFlythroughs', args.flythroughId);

    if (args.result.kind === 'failed') {
      requireBoundedText(args.result.errorMessage, 'error message', 1, 1_000);

      if (!flythrough || flythrough.status !== 'running') {
        return null;
      }

      // A saved video wins over a delayed error from an earlier step.
      if (flythrough.videoStorageId && flythrough.videoMediaType) {
        await ctx.db.patch(flythrough._id, {
          status: 'completed',
          errorMessage: undefined,
          updatedAt: Date.now(),
        });
        return null;
      }

      await ctx.db.patch(flythrough._id, {
        status: 'failed',
        errorMessage: args.result.errorMessage,
        gatewayGenerationFailed:
          args.result.gatewayGenerationFailed ??
          flythrough.gatewayGenerationFailed,
        updatedAt: Date.now(),
      });

      return null;
    }

    if (!flythrough) {
      await ctx.storage.delete(args.result.videoStorageId);
      return null;
    }

    if (flythrough.status !== 'running') {
      if (flythrough.videoStorageId !== args.result.videoStorageId) {
        await ctx.storage.delete(args.result.videoStorageId);
      }

      return null;
    }

    await ctx.db.patch(flythrough._id, {
      status: 'completed',
      videoStorageId: args.result.videoStorageId,
      videoMediaType: args.result.videoMediaType,
      errorMessage: undefined,
      updatedAt: Date.now(),
    });

    return null;
  },
});
