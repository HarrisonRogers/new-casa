import { invalidImage, joinBytes, orientationExif } from './imageMetadata';

function chunk(type: string, data: Uint8Array) {
  const result = new Uint8Array(8 + data.length + (data.length % 2));
  result.set(new TextEncoder().encode(type));
  new DataView(result.buffer).setUint32(4, data.length, true);
  result.set(data, 8);
  return result;
}

function cleanChunks(bytes: Uint8Array, isFrame = false): Uint8Array {
  const parts: Uint8Array[] = [];
  let extended: Uint8Array | undefined;
  let hasExif = false;
  let hasImage = false;
  let chunks = 0;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  for (let offset = 0; offset < bytes.length;) {
    if (++chunks > 10_000) return invalidImage();
    if (offset + 8 > bytes.length) return invalidImage();
    const length = view.getUint32(offset + 4, true);
    const end = offset + 8 + length;
    if (end + (length % 2) > bytes.length) return invalidImage();
    const type = String.fromCharCode(...bytes.subarray(offset, offset + 4));
    const data = bytes.subarray(offset + 8, end);
    if (type === 'VP8 ' || type === 'VP8L' || type === 'ALPH') {
      parts.push(chunk(type, data));
      if (type !== 'ALPH') hasImage = true;
    } else if (!isFrame) {
      if (type === 'VP8X') {
        if (length !== 10 || extended) return invalidImage();
        extended = data.slice();
        parts.push(chunk(type, extended));
      } else if (type === 'EXIF') {
        const exif = orientationExif(data);
        if (exif) {
          parts.push(chunk(type, exif));
          hasExif = true;
        }
      } else if (type === 'ANMF') {
        if (length < 16) return invalidImage();
        parts.push(
          chunk(
            type,
            joinBytes([
              data.subarray(0, 16),
              cleanChunks(data.subarray(16), true),
            ]),
          ),
        );
        hasImage = true;
      } else if (type === 'ICCP' || type === 'ANIM') {
        parts.push(chunk(type, data));
      }
    }
    offset = end + (length % 2);
  }
  if (!hasImage || (hasExif && !extended)) return invalidImage();
  if (extended) {
    // VP8X flags: clear XMP and update EXIF to match the rebuilt chunks.
    const header = parts.find(
      (part) => String.fromCharCode(...part.subarray(0, 4)) === 'VP8X',
    );
    if (header) header[8] = (header[8] & ~0x0c) | (hasExif ? 0x08 : 0);
  }
  return joinBytes(parts);
}

export function stripWebpMetadata(bytes: Uint8Array) {
  const size =
    new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(
      4,
      true,
    ) + 8;
  if (size < 12 || size > bytes.length) return invalidImage();
  const result = joinBytes([
    bytes.subarray(0, 12),
    cleanChunks(bytes.subarray(12, size)),
  ]);
  new DataView(result.buffer).setUint32(4, result.length - 8, true);
  return result;
}
