import { v } from 'convex/values';

import { internal } from '../../_generated/api';
import { internalMutation } from '../../_generated/server';
import { getUserByTokenIdentifier } from '../../users/functions/getUserByTokenIdentifier';
import {
  allowedRoomImageMediaTypes,
  maxRoomImageBytes,
  roomImageCleanupDelayMs,
  type RoomImageMediaType,
} from '../constants';

export const record = internalMutation({
  args: {
    designChatId: v.id('designChats'),
    storageId: v.id('_storage'),
    tokenIdentifier: v.string(),
  },
  returns: v.id('roomImages'),
  handler: async (ctx, args) => {
    const user = await getUserByTokenIdentifier(ctx, args.tokenIdentifier);
    const chat = await ctx.db.get('designChats', args.designChatId);

    if (!user || !chat || chat.userId !== user._id) {
      throw new Error('The design chat was not found');
    }

    const existingImage = await ctx.db
      .query('roomImages')
      .withIndex('by_storageId', (index) =>
        index.eq('storageId', args.storageId),
      )
      .unique();

    if (existingImage) {
      if (existingImage.userId !== user._id) {
        throw new Error('The uploaded room image is not owned by this user');
      }

      return existingImage._id;
    }

    const metadata = await ctx.db.system.get('_storage', args.storageId);
    const mediaType = metadata?.contentType;

    if (
      !metadata ||
      metadata.size <= 0 ||
      metadata.size > maxRoomImageBytes ||
      !allowedRoomImageMediaTypes.some((allowed) => allowed === mediaType)
    ) {
      throw new Error('The uploaded room image metadata is invalid');
    }

    const now = Date.now();
    const roomImageId = await ctx.db.insert('roomImages', {
      userId: user._id,
      designChatId: chat._id,
      storageId: args.storageId,
      mediaType: mediaType as RoomImageMediaType,
      byteSize: metadata.size,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    });

    await ctx.scheduler.runAfter(
      roomImageCleanupDelayMs,
      internal.roomImages.functions.cleanupOrphanedRoomImage.cleanup,
      { roomImageId },
    );

    return roomImageId;
  },
});
