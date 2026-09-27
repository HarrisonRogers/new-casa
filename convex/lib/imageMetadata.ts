export function startsWith(bytes: Uint8Array, text: string) {
  return (
    bytes.length >= text.length &&
    [...text].every(
      (character, index) => bytes[index] === character.charCodeAt(0),
    )
  );
}

/** Keep only the EXIF orientation needed to display the image correctly.
 * Rebuilding the TIFF prevents retaining GPS, thumbnails, maker notes or pointers. */
export function orientationExif(bytes: Uint8Array): Uint8Array | undefined {
  const tiff = startsWith(bytes, 'Exif\0\0') ? bytes.subarray(6) : bytes;
  if (tiff.length < 8) return;
  const littleEndian = startsWith(tiff, 'II');
  if (!littleEndian && !startsWith(tiff, 'MM')) return;
  const view = new DataView(tiff.buffer, tiff.byteOffset, tiff.byteLength);
  if (view.getUint16(2, littleEndian) !== 42) return;
  const offset = view.getUint32(4, littleEndian);
  if (offset < 8 || offset + 2 > tiff.length) return;
  const count = view.getUint16(offset, littleEndian);
  if (offset + 2 + count * 12 + 4 > tiff.length) return;
  for (let index = 0; index < count; index++) {
    const entry = offset + 2 + index * 12;
    if (
      view.getUint16(entry, littleEndian) !== 0x0112 ||
      view.getUint16(entry + 2, littleEndian) !== 3 ||
      view.getUint32(entry + 4, littleEndian) !== 1
    )
      continue;
    const orientation = view.getUint16(entry + 8, littleEndian);
    if (orientation < 1 || orientation > 8) return;
    return new Uint8Array([
      0x49,
      0x49,
      42,
      0,
      8,
      0,
      0,
      0,
      1,
      0,
      0x12,
      1,
      3,
      0,
      1,
      0,
      0,
      0,
      orientation,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
    ]);
  }
}

export function joinBytes(parts: Uint8Array[]) {
  const result = new Uint8Array(
    parts.reduce((size, part) => size + part.length, 0),
  );
  let offset = 0;
  for (const part of parts) {
    result.set(part, offset);
    offset += part.length;
  }
  return result;
}

export function invalidImage(): never {
  throw new Error('The image file is incomplete or unsupported.');
}
