import { matchesImageMediaType } from './imageFile';
import type { SupportedImageMediaType } from './imageFile';
import { invalidImage } from './imageMetadata';
import { stripJpegMetadata } from './stripJpegMetadata';
import { stripPngMetadata } from './stripPngMetadata';
import { stripWebpMetadata } from './stripWebpMetadata';

/** Losslessly remove descriptive metadata before storage or AI processing.
 * Retain rendering information (colour profiles and orientation), never the
 * original EXIF block. Malformed containers fail closed instead of passing through. */
export function stripImageMetadata(
  bytes: Uint8Array,
  mediaType: SupportedImageMediaType,
) {
  if (!matchesImageMediaType(bytes, mediaType)) return invalidImage();
  switch (mediaType) {
    case 'image/jpeg':
      return stripJpegMetadata(bytes);
    case 'image/png':
      return stripPngMetadata(bytes);
    case 'image/webp':
      return stripWebpMetadata(bytes);
  }
}
