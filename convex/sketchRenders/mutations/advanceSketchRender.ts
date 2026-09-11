import { v } from 'convex/values';
import { internalMutation } from '../../_generated/server';

export const advance = internalMutation({
  args: {
    sketchRenderId: v.id('sketchRenders'),
    attempt: v.number(),
    result: v.union(
      v.object({ status: v.literal('rendering') }),
      v.object({
        status: v.literal('completed'),
        renderedImageStorageId: v.id('_storage'),
      }),
      v.object({
        status: v.union(v.literal('failed'), v.literal('rejected')),
        errorMessage: v.string(),
      }),
    ),
  },
  returns: v.boolean(),
  handler: async (ctx, args) => {
    const render = await ctx.db.get('sketchRenders', args.sketchRenderId);
    if (
      !render ||
      render.attempt !== args.attempt ||
      !['validating', 'rendering'].includes(render.status)
    ) {
      if (
        args.result.status === 'completed' &&
        render?.renderedImageStorageId !== args.result.renderedImageStorageId
      ) {
        await ctx.storage.delete(args.result.renderedImageStorageId);
      }
      return false;
    }
    await ctx.db.patch('sketchRenders', render._id, {
      ...args.result,
      updatedAt: Date.now(),
    });
    return true;
  },
});
