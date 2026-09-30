'use node';

import { v } from 'convex/values';

import { internal } from '../../_generated/api';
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
    const bytes = decodeJpegDataUrl(args.imageDataUrl, 512 * 1024);
    await ctx.runMutation(
      internal.generation.mutations.authorizeImageAnalysis.authorize,
      { workload: 'roomValidation' },
    );

    return await validateRoomPhotoBytes(ctx, {
      bytes,
      mediaType: 'image/jpeg',
    });
  },
});
