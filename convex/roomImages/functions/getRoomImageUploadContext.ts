import { v } from 'convex/values';

import { internalQuery } from '../../_generated/server';
import { getUserByTokenIdentifier } from '../../users/functions/getUserByTokenIdentifier';

export const get = internalQuery({
  args: {
    designChatId: v.id('designChats'),
    storageId: v.id('_storage'),
    tokenIdentifier: v.string(),
  },
  returns: v.any(),
  handler: async (ctx, args) => {
    const user = await getUserByTokenIdentifier(ctx, args.tokenIdentifier);

    if (!user) {
      throw new Error('The authenticated user has not been synced');
    }

    const chat = await ctx.db.get('designChats', args.designChatId);

    if (!chat || chat.userId !== user._id) {
      throw new Error('The design chat was not found');
    }

    const existingImage = await ctx.db
      .query('roomImages')
      .withIndex('by_storageId', (index) =>
        index.eq('storageId', args.storageId),
      )
      .unique();
    const metadata = await ctx.db.system.get('_storage', args.storageId);

    return { user, chat, existingImage, metadata };
  },
});
