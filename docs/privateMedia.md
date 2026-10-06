# Private images and flythroughs

Browser-facing design, iteration, job and flythrough queries return app-relative
media URLs. Each `GET` and `HEAD` request authenticates the Clerk session and
checks ownership in Convex before returning any media bytes or metadata.

Supported URLs:

- `/api/media/designs/<designId>/original`
- `/api/media/designs/<designId>/generated`
- `/api/media/jobs/<jobId>/original`
- `/api/media/flythroughs/<flythroughId>/video`

Append `?download=1` to request an attachment. Existing image downloads and video
download links also use these protected URLs.

## Request flow

1. The TanStack server route reads the Clerk session cookie and gets a Convex JWT.
2. The server calls Convex's `POST /private-media/resolve` with that JWT and
   `X-Media-Proxy-Secret`. Both are required. No user ID is accepted as identity.
3. The internal `media/queries/resolvePrivateMedia:resolve` query checks the
   requested record's owner, related design/root ownership, and file metadata.
4. The app server receives the storage location, fetches it without forwarding
   credentials, and streams the contents. It never redirects to the storage URL.

The resolver is internal. The HTTP bridge is server-to-server only; CORS is not
the security boundary. Its dedicated secret prevents an authenticated browser
from retrieving the underlying storage location directly.

Successful media responses use `private, no-cache, must-revalidate`: the browser
can keep file bytes but must revalidate before reusing an HTTP response. A stable,
user-scoped ETag identifies the stored file. The server authenticates the caller
and checks current ownership before returning 304, which avoids another storage
fetch and file download. A changed file or user produces a different ETag.
Cookie refreshes do not invalidate the stored bytes; isolation comes from required
revalidation and the ownership check, not from a cached authorization decision.

Errors remain `private, no-store`. All responses retain explicit CDN no-store
headers, `nosniff`, and a same-origin resource policy. Conditional cache headers
are handled after authorization and are not forwarded to storage. GET supports a single byte range, including suffix
ranges, for video seeking. HEAD returns full-resource headers after authorization.
Malformed or unsatisfiable ranges return 416 after authorization; multipart ranges
are unsupported. If storage ignores Range, the proxy streams only the requested
portion without buffering the whole file.

`Server-Timing` reports authentication, ownership lookup, and (on a full transfer)
storage latency. A `cache` entry labelled `revalidated` indicates a 304 response.
The design page shows its initial metadata while images load, avoids reloading an
image when only metadata changes, and lazy-loads offscreen library images.

## Environment setup

For each environment, configure:

| Variable               | Where                                     | Purpose                                                                        |
| ---------------------- | ----------------------------------------- | ------------------------------------------------------------------------------ |
| `MEDIA_PROXY_SECRET`   | App server and matching Convex deployment | Identical random secret of at least 32 characters; never use a `VITE_` prefix. |
| `VITE_CONVEX_URL`      | App build environment                     | Existing Convex cloud URL; also restricts the permitted storage origin.        |
| `VITE_CONVEX_SITE_URL` | App build environment                     | Matching Convex HTTP actions URL, ending in `.convex.site`.                    |

Optional server-only `CONVEX_CLOUD_URL` and `CONVEX_SITE_URL` overrides are
supported. They must point at the same deployment as the browser's Convex client.
Existing Clerk configuration must also match that deployment's issuer.

Use a different proxy secret for development and production. Missing/short
secrets or mismatched configuration fail closed; there is no public-URL fallback.
Keep the secret out of source control, browser configuration, screenshots and logs.

Local development reads the server secret from ignored `.env.local` through
Nitro. Restart an already running dev server after adding or changing it. Set the
same value on the selected development Convex deployment.

For production, add the secret in Vercel's server environment and to the matching
production Convex deployment before releasing this change. Use the Convex CLI's
interactive secret input so its value need not be placed in shell history:

```sh
pnpm exec convex env set MEDIA_PROXY_SECRET --prod
```

Configure Vercel Preview separately if it uses a different Convex deployment.
Deploy the app and backend as a coordinated release: the updated queries require
the new app media route. Generated API and route types are included in this change.

## Vercel

The installed Nitro Vercel preset enables `supportsResponseStreaming` by default.
The handler returns a readable stream, not a buffered Blob or ArrayBuffer, so it
uses [Vercel response streaming](https://vercel.com/kb/guide/how-to-bypass-vercel-body-size-limit-serverless-functions)
instead of a buffered response subject to the 4.5 MB limit.

Streaming still uses Vercel function time and bandwidth. Verify the configured
function duration accommodates playback/downloads on the deployed environment;
the application itself aborts a storage fetch after five minutes. No CDN/ISR cache
or direct storage rewrite should be configured for `/api/media/**`, since those
would bypass the authorization handler. The full file does not pass through a
Convex HTTP action, avoiding its 20 MB response limit.

## Manual verification

For the full public job/design ownership audit and direct two-account API checks,
see [NEW-10 security verification](securityVerification.md).

Use two accounts and disposable content. Do not use an administrator deployment
key for access tests. This change does not add tests or run an application build.

| Check                                                                          | Expected result                                                        |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| Owner views original/generated images, iterations and in-progress job previews | Images render normally.                                                |
| Owner plays and seeks a flythrough                                             | Playback works; range requests return 206 with matching Content-Range. |
| Owner downloads images and videos                                              | Downloaded files open correctly.                                       |
| Owner sends HEAD to a media URL                                                | 200, correct type/length, no response body.                            |
| Signed-out browser opens a copied new media URL                                | 401, no image/video bytes.                                             |
| Account B opens account A's media URL, including HEAD and Range requests       | 404, no private metadata or file bytes.                                |
| Missing or malformed resource ID while signed in                               | 404.                                                                   |
| Valid owner requests an out-of-bounds byte range                               | 416 with the resource size in Content-Range.                           |
| Browser calls Convex's media resolver with its own JWT but no proxy secret     | 403.                                                                   |
| Server bridge is called with its secret but no JWT                             | 401.                                                                   |
| Inspect query responses and browser network requests                           | App-relative media URLs; no raw storage URLs or proxy secret.          |
| Generate/refine a design and create a flythrough                               | Backend AI processing still receives the correct source image.         |
| Vercel preview downloads a file larger than 4.5 MB                             | Streaming succeeds within the function-duration limit.                 |

Also verify that an owner's `If-None-Match` produces 304 for unchanged content,
while the same header from a signed-out caller or another account produces 401 or
404, never 304. A mismatched `If-Range` should return the full file with status 200
after authorization.

Authorization applies to each new request. It cannot erase already downloaded
files or bytes already received by an open player.

## Existing storage URLs: separate migration required

This change stops exposing raw storage URLs in browser-facing queries. It does
not revoke URLs previously obtained from Convex. No existing files are rotated
or deleted automatically. Do not consider old links revoked until migration and
verification are complete.

Convex requires [deleting the old file to revoke its URL](https://docs.convex.dev/file-storage/serve-files).
A migration must preserve shared references and ongoing work:

1. Take a recoverable backup and pause generation, refinement and file writes.
2. Inventory referenced storage IDs and create a durable old-to-new mapping.
3. Copy each unique file once and verify its content hash, size and media type.
4. Update every reference, including `designs.originalImageId`,
   `designs.finalImageStorageId`, `designJobs.originalImageStorageId`,
   `roomFlythroughs.videoStorageId` and `roomPhotoUploads.storageId`. A generated
   design can also be another refinement job's source file.
5. Verify protected viewing, downloads and references before retiring originals.
6. Delete originals only after verifying that no current or in-flight operation
   still refers to them. Confirm previously copied URLs now fail, then resume work.

Production migration is a separate deployment/data operation, not part of opening
or refreshing a design. Do not delete files merely because they still have an
old public URL; deletion without updating all references would break saved work.
