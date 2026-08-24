type SupportedImageMediaType = 'image/jpeg' | 'image/png' | 'image/webp';

const imageFileExtensions: Record<SupportedImageMediaType, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export function getImageFileExtension(mediaType: SupportedImageMediaType) {
  return imageFileExtensions[mediaType];
}
