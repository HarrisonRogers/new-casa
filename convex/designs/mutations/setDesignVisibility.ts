import { v } from 'convex/values';

import { mutation } from '../../_generated/server';
import { requireDesignOwner } from '../functions/requireDesignOwner';

export const setPublic = mutation({
  args: {
    designId: v.id('designs'),
    public: v.boolean(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const owner = await requireDesignOwner(ctx);
    const design = await ctx.db.get('designs', args.designId);

    if (!design || design.userId !== owner._id) {
      throw new Error('Design not found');
    }

    await ctx.db.patch('designs', design._id, {
      public: args.public,
    });

    return null;
  },
});
