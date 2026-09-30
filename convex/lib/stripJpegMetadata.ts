import {
  invalidImage,
  joinBytes,
  orientationExif,
  startsWith,
} from './imageMetadata';

export function stripJpegMetadata(bytes: Uint8Array) {
  const parts = [bytes.subarray(0, 2)];
  let offset = 2;
  let hasScan = false;
  let segments = 0;
  while (offset < bytes.length) {
    if (++segments > 10_000) return invalidImage();
    if (bytes[offset++] !== 0xff) return invalidImage();
    while (bytes[offset] === 0xff) offset++;
    const marker = bytes[offset++];
    if (marker === 0xd9) {
      if (!hasScan) return invalidImage();
      return joinBytes([...parts, new Uint8Array([0xff, 0xd9])]);
    }
    if (
      marker === 0 ||
      marker === 0xd8 ||
      (marker >= 0xd0 && marker <= 0xd7) ||
      offset + 2 > bytes.length
    )
      return invalidImage();
    const length = bytes[offset] * 256 + bytes[offset + 1];
    if (length < 2 || offset + length > bytes.length) return invalidImage();
    const data = bytes.subarray(offset + 2, offset + length);
    const append = (payload: Uint8Array) => {
      const size = payload.length + 2;
      parts.push(
        new Uint8Array([0xff, marker, size >> 8, size & 0xff]),
        payload,
      );
    };
    if (marker === 0xe1 && startsWith(data, 'Exif\0\0')) {
      const exif = orientationExif(data);
      if (exif) append(joinBytes([new TextEncoder().encode('Exif\0\0'), exif]));
    } else if (
      marker === 0xe0 &&
      startsWith(data, 'JFIF\0') &&
      data.length >= 14
    ) {
      // Keep display density, but discard the embedded thumbnail.
      const jfif = data.slice(0, 14);
      jfif[12] = 0;
      jfif[13] = 0;
      append(jfif);
    } else if (
      (marker === 0xe2 && startsWith(data, 'ICC_PROFILE\0')) ||
      (marker === 0xee && startsWith(data, 'Adobe') && data.length === 12) ||
      ((marker < 0xe0 || marker > 0xef) && marker !== 0xfe)
    ) {
      append(data);
    }
    offset += length;
    if (marker === 0xda) {
      hasScan = true;
      const start = offset;
      // Walk entropy data so metadata between progressive scans is stripped too.
      while (offset < bytes.length) {
        if (bytes[offset] !== 0xff) {
          offset++;
          continue;
        }
        let next = offset + 1;
        while (bytes[next] === 0xff) next++;
        if (bytes[next] === 0 || (bytes[next] >= 0xd0 && bytes[next] <= 0xd7)) {
          offset = next + 1;
          continue;
        }
        break;
      }
      parts.push(bytes.subarray(start, offset));
    }
  }
  return invalidImage();
}
