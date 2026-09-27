import { maximumOriginalImageBytes } from '../../../shared/designJobRequest';
import { stripImageMetadata } from '../../lib/stripImageMetadata';

/** Carries an expected upload validation failure and its HTTP status. */
export class RoomPhotoUploadError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

/** Validates the container and removes private metadata before storage or AI use. */
export async function readRoomPhoto(request: Request): Promise<Blob> {
  const mediaType = request.headers
    .get('Content-Type')
    ?.split(';')[0]
    .trim()
    .toLowerCase();
  if (
    mediaType !== 'image/jpeg' &&
    mediaType !== 'image/png' &&
    mediaType !== 'image/webp'
  ) {
    throw new RoomPhotoUploadError(
      'Choose a JPEG, PNG, or WebP room photo.',
      415,
    );
  }

  // Convex caps HTTP requests at 20 MB. Check the actual body against our
  // stricter 12 MB limit before storing it; client metadata is not trusted.
  const blob = await request.blob();
  if (blob.size > maximumOriginalImageBytes) {
    throw new RoomPhotoUploadError(
      'Room photos must be 12 MB or smaller.',
      413,
    );
  }
  try {
    const bytes = stripImageMetadata(
      new Uint8Array(await blob.arrayBuffer()),
      mediaType,
    );
    return new Blob([bytes], { type: mediaType });
  } catch {
    throw new RoomPhotoUploadError(
      'The uploaded file is not a supported room photo.',
      400,
    );
  }
}
