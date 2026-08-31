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

function loadImage(imageDataUrl: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();

    image.addEventListener('load', () => resolve(image), { once: true });
    image.addEventListener(
      'error',
      () => reject(new Error('The selected image could not be decoded.')),
      { once: true },
    );
    image.src = imageDataUrl;
  });
}

export async function createRoomPhotoValidationThumbnail(imageDataUrl: string) {
  const image = await loadImage(imageDataUrl);
  const largestDimension = Math.max(image.naturalWidth, image.naturalHeight);

  if (largestDimension === 0) {
    throw new Error('The selected image has invalid dimensions.');
  }

  const scale = Math.min(
    1,
    validationThumbnailMaximumDimension / largestDimension,
  );
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');

  if (!context) {
    throw new Error('An image thumbnail could not be created.');
  }

  canvas.width = width;
  canvas.height = height;
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, width, height);
  context.drawImage(image, 0, 0, width, height);

  return canvas.toDataURL('image/jpeg', validationThumbnailQuality);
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
