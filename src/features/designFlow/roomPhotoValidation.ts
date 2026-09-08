import { createImageThumbnail } from '@/lib/imageThumbnail';

export type RoomPhotoValidationStatus =
  'idle' | 'validating' | 'valid' | 'invalid' | 'error';

export type RoomPhotoValidationReason =
  | 'valid'
  | 'notInterior'
  | 'insufficientRoomView'
  | 'imageQualityTooLow'
  | 'notSingleRoomPhoto';

const validationThumbnailMaximumDimension = 512;
const validationThumbnailQuality = 0.8;

export function createRoomPhotoValidationThumbnail(imageDataUrl: string) {
  return createImageThumbnail(
    imageDataUrl,
    validationThumbnailMaximumDimension,
    validationThumbnailQuality,
  );
}

export function getRoomPhotoValidationError(
  reasonCode: RoomPhotoValidationReason,
) {
  switch (reasonCode) {
    case 'notInterior':
      return 'Choose a photo of an indoor room or interior space.';
    case 'insufficientRoomView':
      return 'Show more of the room so we can understand its layout.';
    case 'imageQualityTooLow':
      return 'Choose a brighter, sharper photo where the room is easy to see.';
    case 'notSingleRoomPhoto':
      return 'Choose one room photo rather than a collage or screenshot.';
    case 'valid':
      return 'Choose a clear photo that shows the room you want to redesign.';
  }
}
