import { invalidImage, joinBytes, orientationExif } from './imageMetadata';

// Image, colour, transparency and animation chunks; descriptive/private chunks
// (including text, timestamps and unknown extensions) are deliberately omitted.
const renderingChunks = new Set([
  'IHDR',
  'PLTE',
  'IDAT',
  'IEND',
  'tRNS',
  'cHRM',
  'gAMA',
  'iCCP',
  'sBIT',
  'sRGB',
  'bKGD',
  'pHYs',
  'acTL',
  'fcTL',
  'fdAT',
  'cICP',
  'mDCv',
  'cLLi',
]);

function exifChunk(data: Uint8Array) {
  const chunk = new Uint8Array(data.length + 12);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, data.length);
  chunk.set(new TextEncoder().encode('eXIf'), 4);
  chunk.set(data, 8);
  let crc = 0xffffffff;
  for (const byte of chunk.subarray(4, -4)) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++)
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  view.setUint32(chunk.length - 4, (crc ^ 0xffffffff) >>> 0);
  return chunk;
}

export function stripPngMetadata(bytes: Uint8Array) {
  const parts = [bytes.subarray(0, 8)];
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let hasImage = false;
  let chunks = 0;
  for (let offset = 8; offset < bytes.length;) {
    if (++chunks > 10_000) return invalidImage();
    if (offset + 12 > bytes.length) return invalidImage();
    const length = view.getUint32(offset);
    const end = offset + 12 + length;
    if (end > bytes.length) return invalidImage();
    const type = String.fromCharCode(...bytes.subarray(offset + 4, offset + 8));
    if (offset === 8 && (type !== 'IHDR' || length !== 13))
      return invalidImage();
    if (type === 'IDAT') hasImage = true;
    if (type === 'eXIf') {
      const exif = orientationExif(bytes.subarray(offset + 8, end - 4));
      if (exif) parts.push(exifChunk(exif));
    } else if (renderingChunks.has(type)) {
      parts.push(bytes.subarray(offset, end));
    } else if ((bytes[offset + 4] & 32) === 0) {
      return invalidImage(); // Unknown critical chunks cannot be safely removed.
    }
    if (type === 'IEND') {
      if (length !== 0 || !hasImage) return invalidImage();
      return joinBytes(parts); // Drop trailing bytes as well.
    }
    offset = end;
  }
  return invalidImage();
}
