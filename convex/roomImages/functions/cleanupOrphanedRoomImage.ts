import { v } from 'convex/values';

import { internalMutation } from '../../_generated/server';

export const cleanup = internalMutation({
  args: {
    roomImageId: v.id('roomImages'),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const roomImage = await ctx.db.get('roomImages', args.roomImageId);

    if (!roomImage || roomImage.status !== 'pending') {
      return null;
    }

    await ctx.storage.delete(roomImage.storageId);
    await ctx.db.delete('roomImages', roomImage._id);
    return null;
  },
});
