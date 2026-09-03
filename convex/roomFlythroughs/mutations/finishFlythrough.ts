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
    videoStorageId: v.optional(v.id('_storage')),
  }),
);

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

      if (!flythrough) {
        if (args.result.videoStorageId) {
          await ctx.storage.delete(args.result.videoStorageId);
        }

        return null;
      }

      if (flythrough.status !== 'running') {
        if (
          args.result.videoStorageId &&
          flythrough.videoStorageId !== args.result.videoStorageId
        ) {
          await ctx.storage.delete(args.result.videoStorageId);
        }

        return null;
      }

      if (args.result.videoStorageId) {
        await ctx.storage.delete(args.result.videoStorageId);
      }

      await ctx.db.patch(flythrough._id, {
        status: 'failed',
        errorMessage: args.result.errorMessage,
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
