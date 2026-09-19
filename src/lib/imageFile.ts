type SupportedImageMediaType = 'image/jpeg' | 'image/png' | 'image/webp';

const imageFileExtensions: Record<SupportedImageMediaType, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export function getImageFileExtension(mediaType: SupportedImageMediaType) {
  return imageFileExtensions[mediaType];
}

export function getImageDownloadFilename(
  title: string,
  mediaType?: SupportedImageMediaType,
) {
  const slug =
    title
      .normalize('NFKD')
      .replace(/\p{M}/gu, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'space-design';

  return mediaType ? `${slug}.${getImageFileExtension(mediaType)}` : slug;
}
