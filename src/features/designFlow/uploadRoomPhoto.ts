import type { Id } from '../../../convex/_generated/dataModel';
import { maximumOriginalImageBytes } from '../../../shared/designJobRequest';
import { designUploadResponseSchema } from './designFlowSchema';
import type { RoomPhoto } from './designFlowSchema';

export async function uploadRoomPhoto(
  uploadUrl: string,
  photo: RoomPhoto,
  token: string,
) {
  const photoResponse = await fetch(photo.url);
  if (!photoResponse.ok)
    throw new Error('The selected space photo could not be read.');
  const photoBlob = await photoResponse.blob();
  if (
    photoBlob.size !== photo.size ||
    photoBlob.size > maximumOriginalImageBytes
  ) {
    throw new Error('Choose a space photo that is 12 MB or smaller.');
  }

  const response = await fetch(uploadUrl, {
    method: 'POST',
    credentials: 'omit',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': photo.mediaType,
    },
    body: photoBlob,
  });
  if (!response.ok) {
    if (response.status === 413)
      throw new Error('Space photos must be 12 MB or smaller.');
    if (response.status === 401)
      throw new Error('Your session expired. Sign in and try again.');
    throw new Error('The space photo could not be uploaded. Please try again.');
  }
  const result = designUploadResponseSchema.safeParse(await response.json());
  if (!result.success)
    throw new Error('The space photo upload returned an invalid response.');
  return result.data.storageId as Id<'_storage'>;
}
