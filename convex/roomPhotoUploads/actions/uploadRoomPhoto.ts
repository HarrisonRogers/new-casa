import { api, internal } from '../../_generated/api';
import type { Id } from '../../_generated/dataModel';
import { httpAction } from '../../_generated/server';
import {
  readRoomPhoto,
  RoomPhotoUploadError,
} from '../functions/readRoomPhoto';
import { uploadCorsHeaders } from '../functions/uploadCorsHeaders';

/**
 * Validates and stores a signed-in user's room photo, then records its owner.
 * Removes the newly stored file if registration fails.
 */
export const upload = httpAction(async (ctx, request) => {
  const respond = (body: object, status: number) =>
    Response.json(body, { status, headers: uploadCorsHeaders });
  if (!(await ctx.auth.getUserIdentity())) {
    return respond({ error: 'Sign in to upload a room photo.' }, 401);
  }
  const user = await ctx.runQuery(api.users.queries.getCurrentUser.get, {});
  if (!user) return respond({ error: 'Your account is not ready yet.' }, 403);

  let storageId: Id<'_storage'> | undefined;
  try {
    const blob = await readRoomPhoto(request);
    storageId = await ctx.storage.store(blob);
    await ctx.runMutation(
      internal.roomPhotoUploads.mutations.recordUpload.record,
      { storageId },
    );
    return respond({ storageId }, 201);
  } catch (error) {
    // Only a file created by this request is eligible for failure cleanup.
    if (storageId) await ctx.storage.delete(storageId);
    if (error instanceof RoomPhotoUploadError) {
      return respond({ error: error.message }, error.status);
    }
    return respond(
      { error: 'The room photo could not be uploaded. Please try again.' },
      500,
    );
  }
});
