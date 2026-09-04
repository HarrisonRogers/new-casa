import type { Id } from '../../_generated/dataModel';
import type { MutationCtx } from '../../_generated/server';

/**
 * Deletes an upload only when its recorded owner and design job both match.
 * Leaves legacy files without verified ownership untouched.
 */
export async function deleteOwnedRoomPhoto(
  ctx: MutationCtx,
  storageId: Id<'_storage'>,
  userId: Id<'users'>,
  designJobId: Id<'designJobs'> | undefined,
) {
  const upload = await ctx.db
    .query('roomPhotoUploads')
    .withIndex('by_storageId', (index) => index.eq('storageId', storageId))
    .unique();

  // Older client-supplied IDs have no reliable uploader provenance. Do not
  // delete those files or infer their ownership from the referring design.
  if (
    !upload ||
    upload.userId !== userId ||
    !designJobId ||
    upload.designJobId !== designJobId
  ) {
    return;
  }
  await ctx.storage.delete(storageId);
  await ctx.db.delete('roomPhotoUploads', upload._id);
}
