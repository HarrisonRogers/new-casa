import { createImageThumbnail } from '@/lib/imageThumbnail';

export type RoomPhotoValidationStatus =
  'idle' | 'validating' | 'valid' | 'invalid' | 'error';

const validationThumbnailMaximumDimension = 512;
const validationThumbnailQuality = 0.8;

export function createRoomPhotoValidationThumbnail(imageDataUrl: string) {
  return createImageThumbnail(
    imageDataUrl,
    validationThumbnailMaximumDimension,
    validationThumbnailQuality,
  );
}

export { getSpacePhotoValidationError as getRoomPhotoValidationError } from '../../../shared/spacePhotoValidation';
