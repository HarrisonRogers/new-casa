import { v } from 'convex/values';

import { internal } from '../../_generated/api';
import { type Doc, type Id } from '../../_generated/dataModel';
import { action } from '../../_generated/server';
import {
  allowedRoomImageMediaTypes,
  maxRoomImageBytes,
  type RoomImageMediaType,
} from '../constants';

export const confirm = action({
  args: {
    designChatId: v.id('designChats'),
    storageId: v.id('_storage'),
  },
  returns: v.id('roomImages'),
  handler: async (ctx, args): Promise<Id<'roomImages'>> => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error('Not authenticated');
    }

    const uploadContext: {
      user: Doc<'users'>;
      chat: Doc<'designChats'>;
      existingImage: Doc<'roomImages'> | null;
      metadata: { contentType?: string; size: number } | null;
    } = await ctx.runQuery(
      internal.roomImages.functions.getRoomImageUploadContext.get,
      {
        ...args,
        tokenIdentifier: identity.tokenIdentifier,
      },
    );

    if (uploadContext.existingImage) {
      if (uploadContext.existingImage.userId !== uploadContext.user._id) {
        throw new Error('The uploaded room image is not owned by this user');
      }

      return uploadContext.existingImage._id;
    }

    const metadata = uploadContext.metadata;
    const mediaType = metadata?.contentType;

    if (
      !metadata ||
      metadata.size <= 0 ||
      metadata.size > maxRoomImageBytes ||
      !allowedRoomImageMediaTypes.some((allowed) => allowed === mediaType)
    ) {
      await ctx.storage.delete(args.storageId);
      throw new Error(
        'Room images must be JPEG, PNG, or WebP files no larger than 12 MiB',
      );
    }

    const imageUrl = await ctx.storage.getUrl(args.storageId);

    if (!imageUrl) {
      throw new Error('The uploaded room image is unavailable');
    }

    const response = await fetch(imageUrl);
    const bytes = new Uint8Array(await response.arrayBuffer());

    if (
      !response.ok ||
      bytes.byteLength !== metadata.size ||
      !matchesImageMediaType(bytes, mediaType as RoomImageMediaType)
    ) {
      await ctx.storage.delete(args.storageId);
      throw new Error('The uploaded room image contents are invalid');
    }

    return await ctx.runMutation(
      internal.roomImages.functions.recordRoomImageUpload.record,
      {
        ...args,
        tokenIdentifier: identity.tokenIdentifier,
      },
    );
  },
});

function matchesImageMediaType(
  bytes: Uint8Array,
  mediaType: RoomImageMediaType,
) {
  if (mediaType === 'image/jpeg') {
    return (
      bytes.length >= 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff
    );
  }

  if (mediaType === 'image/png') {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  return (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' &&
    String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP'
  );
}
