export interface MediaRange {
  start: number;
  end: number;
}

/** Browsers request one byte range when seeking. Reject unsupported multipart ranges. */
export function parseMediaRange(
  header: string,
  size: number,
): MediaRange | null {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match || (!match[1] && !match[2])) return null;
  if (!match[1]) {
    const suffix = Number(match[2]);
    if (!Number.isSafeInteger(suffix) || suffix <= 0) return null;
    return { start: Math.max(0, size - suffix), end: size - 1 };
  }
  const start = Number(match[1]);
  const requestedEnd = match[2] ? Number(match[2]) : size - 1;
  if (
    !Number.isSafeInteger(start) ||
    !Number.isSafeInteger(requestedEnd) ||
    start >= size ||
    requestedEnd < start
  )
    return null;
  return { start, end: Math.min(requestedEnd, size - 1) };
}

/** Fallback if storage ignores Range: discard the prefix without buffering the file. */
export function streamMediaRange(
  body: ReadableStream<Uint8Array>,
  range: MediaRange,
) {
  const reader = body.getReader();
  let position = 0;
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        while (position <= range.end) {
          const { done, value } = await reader.read();
          if (done) {
            controller.error(new Error('Media stream ended early'));
            return;
          }
          const chunkStart = position;
          position += value.byteLength;
          if (position <= range.start) continue;
          const start = Math.max(0, range.start - chunkStart);
          const end = Math.min(value.byteLength, range.end + 1 - chunkStart);
          controller.enqueue(value.subarray(start, end));
          if (position > range.end) {
            controller.close();
            await reader.cancel().catch(() => {});
          }
          return;
        }
      } catch {
        controller.error(new Error('Media stream interrupted'));
      }
    },
    cancel(reason) {
      return reader.cancel(reason);
    },
  });
}
