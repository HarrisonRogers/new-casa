'use node';

import { v } from 'convex/values';

import { api } from '../../_generated/api';
import { action } from '../../_generated/server';
import { matchesImageMediaType } from '../../lib/imageFile';
import {
  roomPhotoValidationResultValidator,
  validateRoomPhotoBytes,
} from '../functions/roomPhotoValidation';

const jpegDataUrlPrefix = 'data:image/jpeg;base64,';
const maximumValidationImageBytes = 512 * 1024;

function decodeValidationImage(imageDataUrl: string) {
  if (!imageDataUrl.startsWith(jpegDataUrlPrefix)) {
    throw new Error('The validation thumbnail must be a JPEG data URL');
  }

  const base64 = imageDataUrl.slice(jpegDataUrlPrefix.length);
  const maximumBase64Length = Math.ceil(maximumValidationImageBytes / 3) * 4;

  if (
    base64.length === 0 ||
    base64.length > maximumBase64Length ||
    base64.length % 4 !== 0 ||
    !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)
  ) {
    throw new Error('The validation thumbnail data is invalid');
  }

  const bytes = Buffer.from(base64, 'base64');

  if (
    bytes.byteLength === 0 ||
    bytes.byteLength > maximumValidationImageBytes ||
    !matchesImageMediaType(bytes, 'image/jpeg') ||
    bytes[bytes.byteLength - 2] !== 0xff ||
    bytes[bytes.byteLength - 1] !== 0xd9
  ) {
    throw new Error('The validation thumbnail is not a valid JPEG');
  }

  return bytes;
}

export const validate = action({
  args: {
    imageDataUrl: v.string(),
  },
  returns: roomPhotoValidationResultValidator,
  handler: async (ctx, args) => {
    const user = await ctx.runQuery(api.users.queries.getCurrentUser.get, {});

    if (!user) {
      throw new Error('The authenticated user has not been synced');
    }

    const bytes = decodeValidationImage(args.imageDataUrl);

    return await validateRoomPhotoBytes({
      bytes,
      mediaType: 'image/jpeg',
    });
  },
});
