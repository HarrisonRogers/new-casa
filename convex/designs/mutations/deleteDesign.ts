import { v } from 'convex/values';

import { mutation } from '../../_generated/server';
import { requireDesignOwner } from '../functions/requireDesignOwner';

export const remove = mutation({
  args: {
    designId: v.id('designs'),
    confirmation: v.literal('delete'),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const owner = await requireDesignOwner(ctx);
    const design = await ctx.db.get('designs', args.designId);

    if (!design || design.userId !== owner._id) {
      throw new Error('Design not found');
    }

    await ctx.storage.delete(design.finalImageStorageId);

    if (design.originalImageId) {
      await ctx.storage.delete(design.originalImageId);
    }

    await ctx.db.delete('designs', design._id);

    return null;
  },
});
