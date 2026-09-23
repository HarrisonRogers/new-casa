import { privateMediaLocationSchema } from '../../../../shared/privateMedia';
import type { PrivateMediaRequest } from '../../../../shared/privateMedia';
import { MediaRequestError } from './mediaRequestError';

/** Resolve storage locations server-side without exposing the proxy credential. */
export async function getPrivateMediaLocation(
  media: PrivateMediaRequest,
  token: string,
  signal: AbortSignal,
) {
  const secret = process.env.MEDIA_PROXY_SECRET;
  const siteUrl =
    process.env.CONVEX_SITE_URL ?? import.meta.env.VITE_CONVEX_SITE_URL;
  const cloudUrl =
    process.env.CONVEX_CLOUD_URL ?? import.meta.env.VITE_CONVEX_URL;
  if (!secret || secret.length < 32 || !siteUrl || !cloudUrl) {
    throw new MediaRequestError(503);
  }
  const response = await fetch(new URL('/private-media/resolve', siteUrl), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'X-Media-Proxy-Secret': secret,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(media),
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.any([signal, AbortSignal.timeout(15_000)]),
  });
  if (!response.ok) {
    await response.body?.cancel();
    // A rejected proxy credential is a server configuration error, not user access.
    const status =
      response.status === 401 || response.status === 404
        ? response.status
        : response.status === 403 || response.status === 503
          ? 503
          : 502;
    throw new MediaRequestError(status);
  }
  const body: unknown = await response.json();
  const parsed = privateMediaLocationSchema.safeParse(body);
  if (!parsed.success) throw new MediaRequestError(502);
  const storageUrl = new URL(parsed.data.url);
  if (
    storageUrl.origin !== new URL(cloudUrl).origin ||
    !/^\/api\/storage\/[a-zA-Z0-9_-]+$/.test(storageUrl.pathname) ||
    storageUrl.username ||
    storageUrl.password ||
    storageUrl.search ||
    storageUrl.hash
  ) {
    throw new MediaRequestError(502);
  }
  return parsed.data;
}
