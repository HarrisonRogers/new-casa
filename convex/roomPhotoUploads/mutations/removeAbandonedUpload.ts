import { v } from 'convex/values';

import { internalMutation } from '../../_generated/server';

/** Removes an expired upload and its ownership record unless a design job has claimed it. */
export const remove = internalMutation({
  args: { uploadId: v.id('roomPhotoUploads') },
  returns: v.null(),
  handler: async (ctx, args) => {
    const upload = await ctx.db.get('roomPhotoUploads', args.uploadId);
    // Claiming the upload and attaching it to a job happen in one transaction.
    if (
      !upload ||
      upload.designJobId ||
      upload.sketchRenderId ||
      upload.expiresAt > Date.now()
    ) {
      return null;
    }
    await ctx.storage.delete(upload.storageId);
    await ctx.db.delete('roomPhotoUploads', upload._id);
    return null;
  },
});
