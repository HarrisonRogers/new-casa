import { internal } from '../../_generated/api';
import { env, httpAction } from '../../_generated/server';
import { privateMediaRequestSchema } from '../../../shared/privateMedia';
import { verifyMediaProxySecret } from '../functions/verifyMediaProxySecret';

/** Requires both the app server's credential and the actual caller's identity.
 * No browser CORS access, storage redirects, or user IDs supplied as identity. */
export const resolve = httpAction(async (ctx, request) => {
  const respond = (body: unknown, status: number) =>
    Response.json(body, {
      status,
      headers: {
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  const secret = env.MEDIA_PROXY_SECRET;
  if (!secret || secret.length < 32)
    return respond({ error: 'Media unavailable' }, 503);
  if (
    !(await verifyMediaProxySecret(
      secret,
      request.headers.get('X-Media-Proxy-Secret'),
    ))
  ) {
    return respond({ error: 'Forbidden' }, 403);
  }
  if (!(await ctx.auth.getUserIdentity()))
    return respond({ error: 'Not authenticated' }, 401);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return respond({ error: 'Invalid request' }, 400);
  }
  const parsed = privateMediaRequestSchema.safeParse(body);
  if (!parsed.success) return respond({ error: 'Invalid request' }, 400);
  const location = await ctx.runQuery(
    internal.media.queries.resolvePrivateMedia.resolve,
    parsed.data,
  );
  return location
    ? respond(location, 200)
    : respond({ error: 'Media not found' }, 404);
});
