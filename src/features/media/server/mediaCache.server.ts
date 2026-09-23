import { createHmac } from 'node:crypto';
import type { PrivateMediaLocation } from '../../../../shared/privateMedia';

/** A stable, user-scoped validator. Neither the storage URL nor credentials leave the server. */
export function privateMediaEtag(
  location: PrivateMediaLocation,
  userId: string,
) {
  const secret = process.env.MEDIA_PROXY_SECRET;
  if (!secret) throw new Error('Media proxy is not configured');
  const digest = createHmac('sha256', secret)
    .update(
      JSON.stringify([
        userId,
        location.url,
        location.size,
        location.contentType,
      ]),
    )
    .digest('hex');
  return `"${digest}"`;
}

/** GET/HEAD use weak comparison for If-None-Match; If-Range requires a strong match. */
export function matchesMediaEtag(header: string | null, etag: string) {
  return (
    header?.split(',').some((value) => {
      const tag = value.trim();
      return tag === '*' || tag.replace(/^W\//, '') === etag;
    }) ?? false
  );
}
