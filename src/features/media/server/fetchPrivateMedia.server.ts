import type { PrivateMediaLocation } from '../../../../shared/privateMedia';
import type { MediaRange } from './mediaRange';
import { streamMediaRange } from './mediaRange';
import { MediaRequestError } from './mediaRequestError';

/** Validate storage responses before forwarding bytes, with a streaming range fallback. */
export async function fetchPrivateMedia(
  location: PrivateMediaLocation,
  range: MediaRange | undefined,
  signal: AbortSignal,
) {
  const headers = new Headers({ 'Accept-Encoding': 'identity' });
  if (range) headers.set('Range', `bytes=${range.start}-${range.end}`);
  // Never forward Clerk cookies, JWTs, or the proxy secret to storage.
  const response = await fetch(location.url, {
    headers,
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.any([signal, AbortSignal.timeout(300_000)]),
  });
  const partial =
    response.status === 206 &&
    range !== undefined &&
    response.headers.get('Content-Range') ===
      `bytes ${range.start}-${range.end}/${location.size}`;
  const full = response.status === 200;
  const contentLength = response.headers.get('Content-Length');
  const expectedLength = partial ? range.end - range.start + 1 : location.size;
  const encoding = response.headers.get('Content-Encoding');
  if (
    (!partial && !full) ||
    !response.body ||
    (encoding && encoding !== 'identity') ||
    (contentLength !== null && Number(contentLength) !== expectedLength)
  ) {
    await response.body?.cancel();
    throw new MediaRequestError(response.status === 404 ? 404 : 502);
  }
  return range && full ? streamMediaRange(response.body, range) : response.body;
}
