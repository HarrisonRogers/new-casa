import { matchesImageMediaType } from './imageFile';

/** Decode only a bounded, complete JPEG. Callers pass transient thumbnails;
 * this helper never stores or logs their bytes. */
export function decodeJpegDataUrl(imageDataUrl: string, maximumBytes: number) {
  const prefix = 'data:image/jpeg;base64,';
  if (!imageDataUrl.startsWith(prefix))
    throw new Error('Choose a valid JPEG image.');
  const base64 = imageDataUrl.slice(prefix.length);
  if (
    !base64.length ||
    base64.length > Math.ceil(maximumBytes / 3) * 4 ||
    base64.length % 4 !== 0 ||
    !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)
  ) {
    throw new Error('The image is too large or invalid. Choose it again.');
  }
  const bytes = Buffer.from(base64, 'base64');
  if (
    !bytes.length ||
    bytes.length > maximumBytes ||
    !matchesImageMediaType(bytes, 'image/jpeg') ||
    bytes[bytes.length - 2] !== 0xff ||
    bytes[bytes.length - 1] !== 0xd9
  ) {
    throw new Error('The image is not a complete JPEG. Choose another image.');
  }
  return bytes;
}
