'use node';

import { v } from 'convex/values';

import { api } from '../../_generated/api';
import { action } from '../../_generated/server';
import { decodeJpegDataUrl } from '../../lib/decodeJpegDataUrl';
import {
  roomPhotoValidationResultValidator,
  validateRoomPhotoBytes,
} from '../functions/roomPhotoValidation';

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

    const bytes = decodeJpegDataUrl(args.imageDataUrl, 512 * 1024);

    return await validateRoomPhotoBytes({
      bytes,
      mediaType: 'image/jpeg',
    });
  },
});
