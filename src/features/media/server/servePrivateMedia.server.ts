import { auth } from '@clerk/tanstack-react-start/server';
import { privateMediaRequestSchema } from '../../../../shared/privateMedia';
import type { PrivateMediaLocation } from '../../../../shared/privateMedia';
import { getPrivateMediaLocation } from './getPrivateMediaLocation.server';
import { fetchPrivateMedia } from './fetchPrivateMedia.server';
import { MediaRequestError } from './mediaRequestError';
import { parseMediaRange } from './mediaRange';
import { matchesMediaEtag, privateMediaEtag } from './mediaCache.server';

const privateHeaders = {
  'Cache-Control': 'private, no-store',
  'CDN-Cache-Control': 'no-store',
  'Vercel-CDN-Cache-Control': 'no-store',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'X-Content-Type-Options': 'nosniff',
  Vary: 'Cookie',
};

const extensions: Record<PrivateMediaLocation['contentType'], string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
};

/** Cookies authenticate the app request; Convex verifies ownership with the user's JWT. */
export async function servePrivateMedia(request: Request, params: unknown) {
  const errorResponse = (
    status: number,
    extraHeaders?: Record<string, string>,
  ) =>
    new Response(
      request.method === 'HEAD'
        ? null
        : status === 401
          ? 'Sign in to view this media.'
          : status === 404
            ? 'Media not found.'
            : 'Media unavailable.',
      {
        status,
        headers: {
          ...privateHeaders,
          'Content-Type': 'text/plain; charset=utf-8',
          ...extraHeaders,
        },
      },
    );

  try {
    const startedAt = performance.now();
    const session = await auth();
    if (!session.userId) return errorResponse(401);
    const media = privateMediaRequestSchema.safeParse(params);
    if (!media.success) return errorResponse(404);
    const token = await session.getToken(
      session.sessionClaims.aud === 'convex' ? {} : { template: 'convex' },
    );
    if (!token) return errorResponse(401);
    const authenticatedAt = performance.now();
    const location = await getPrivateMediaLocation(
      media.data,
      token,
      request.signal,
    );
    const resolvedAt = performance.now();
    const timings = `auth;dur=${(authenticatedAt - startedAt).toFixed(1)}, ownership;dur=${(resolvedAt - authenticatedAt).toFixed(1)}`;

    // Ownership has already been checked, even when returning a cached body.
    // no-cache permits local storage but requires authorization before each reuse.
    const etag = privateMediaEtag(location, session.userId);
    const headers = new Headers(privateHeaders);
    headers.set('Cache-Control', 'private, no-cache, must-revalidate');
    // Cookie rotation must not discard the bytes. Revalidation and a user-scoped
    // ETag enforce isolation; errors remain no-store and never return 304.
    headers.delete('Vary');
    headers.set('ETag', etag);
    headers.set('Server-Timing', timings);
    if (matchesMediaEtag(request.headers.get('If-None-Match'), etag)) {
      headers.append('Server-Timing', 'cache;desc="revalidated"');
      return new Response(null, { status: 304, headers });
    }

    // HEAD describes the full resource. Range is only meaningful on GET.
    const ifRange = request.headers.get('If-Range');
    const rangeHeader =
      request.method === 'GET' && (!ifRange || ifRange === etag)
        ? request.headers.get('Range')
        : null;
    const range = rangeHeader
      ? parseMediaRange(rangeHeader, location.size)
      : undefined;
    if (range === null)
      return errorResponse(416, {
        'Content-Range': `bytes */${location.size}`,
      });
    const contentLength = range ? range.end - range.start + 1 : location.size;
    headers.set('Content-Type', location.contentType);
    headers.set('Content-Length', String(contentLength));
    headers.set('Accept-Ranges', 'bytes');
    const filename = `${media.data.resource}-${media.data.resourceId}-${media.data.variant}.${extensions[location.contentType]}`;
    const disposition =
      new URL(request.url).searchParams.get('download') === '1'
        ? 'attachment'
        : 'inline';
    headers.set(
      'Content-Disposition',
      `${disposition}; filename="${filename}"`,
    );
    if (range)
      headers.set(
        'Content-Range',
        `bytes ${range.start}-${range.end}/${location.size}`,
      );
    if (request.method === 'HEAD') return new Response(null, { headers });

    const body = await fetchPrivateMedia(location, range, request.signal);
    headers.append(
      'Server-Timing',
      `storage;dur=${(performance.now() - resolvedAt).toFixed(1)}`,
    );
    return new Response(body, { status: range ? 206 : 200, headers });
  } catch (error) {
    // Never serialize upstream errors: they can contain a private URL or credentials.
    return errorResponse(
      error instanceof MediaRequestError ? error.status : 502,
    );
  }
}
