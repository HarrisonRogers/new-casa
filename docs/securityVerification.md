# NEW-10: ownership and server-secret verification

Issue: [NEW-10](https://linear.app/new-casa/issue/NEW-10/verify-private-resource-ownership-and-protect-server-secrets).

## Source review: 30 September 2026

Reviewed checkout `18d831d`, including all 29 public Convex RPC operations, the
three HTTP handlers in `convex/http.ts`, browser environment reads, and the
private-media server route. No exploitable cross-account ownership gap or
server-secret exposure was found in the reviewed source. No runtime code change
was needed. This is source-review evidence, **not a production verification pass**.
No build, deployment, automated tests, package changes, or data migration were run.

Authentication is configured in `convex/auth.config.ts`. Both
`users/functions/requireUserIdentity.ts` and
`users/functions/requireCurrentUser.ts` derive identity from `ctx.auth` and look
up the user through `users.by_tokenIdentifier`. No public operation accepts an
authorization identity or role from its caller.

The four authorization scan categories were checked before tracing helpers:

| Category                                      | Result                                                                                                                                                                                                                                                                                                            |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Caller-supplied identity                      | No public `userId`, `ownerId`, `actorId`, `authorId`, or `accountId` authorization argument.                                                                                                                                                                                                                      |
| Document access without ownership             | ID-based job/design operations check `record.userId` against the authenticated user's database ID. Style deletion checks through `requireStyleOwner`.                                                                                                                                                             |
| Sensitive query results by caller-supplied ID | User profile reads take no ID and resolve only the caller. Private job/design/style reads enforce ownership.                                                                                                                                                                                                      |
| Parent references on writes                   | Reviewed `prepareDesignUpload`, `startDesignJob`, `startDesignRefinement`, `retryDesignJob`, `markRefinementSeen`, `startFlythrough`, and `retrySavingFlythrough`. Upload claims, custom-style references, source designs, refinement roots, and existing jobs have ownership checks directly or through helpers. |

### Public job/design access inventory

Paths below are Convex RPC paths, relative to `convex/` and followed by the export
name. They can be called directly even when the UI hides the corresponding action.

| RPC path                                                  | Ownership boundary                                                                                                      |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `designJobs/queries/getDesignJob:get`                     | Checks job owner; separately checks the associated design owner before returning design fields.                         |
| `designJobs/queries/getActiveDesignJob:get`               | `findActiveDesignJob` checks the user pointer and uses a user-scoped index.                                             |
| `designJobs/queries/getLatestRefinement:get`              | Index requires the authenticated user ID and requested root ID together.                                                |
| `designJobs/queries/resolveDesignChat:resolve`            | Checks job/design ownership before resolving conversation identity.                                                     |
| `designJobs/mutations/prepareDesignUpload:prepare`        | Caller-owned active job; `resolveStyleSnapshot` requires style ownership.                                               |
| `designJobs/mutations/startDesignJob:start`               | Claims only the caller's unexpired, unclaimed upload; verifies custom-style ownership.                                  |
| `designJobs/mutations/startDesignRefinement:start`        | Checks source owner and `requireDesignRoot`; writes the caller as owner.                                                |
| `designJobs/mutations/retryDesignJob:retry`               | Checks job and refinement-root owners before updates or scheduling.                                                     |
| `designJobs/mutations/discardFailedDesignJob:discard`     | Checks job owner; `deleteOwnedRoomPhoto` checks upload owner/claim before deleting bytes.                               |
| `designs/queries/getCurrentUserDesign:get`                | Checks design owner before projecting detail.                                                                           |
| `designs/queries/getConversationDesign:get`               | Checks root, selected design, and membership of the selected design in that conversation.                               |
| `designs/queries/listDesignIterations:list`               | Checks root owner and paginates a user/root-scoped index.                                                               |
| `designs/queries/listCurrentUserDesigns:list`             | Every category/conversation branch uses the authenticated user's ID in its index.                                       |
| `designs/queries/listSidebarDesigns:list`                 | User-scoped jobs/designs; separately filters loaded roots by owner.                                                     |
| `designs/mutations/deleteDesign:remove`                   | Checks design/root ownership and initial job ownership before deleting history. Cleanup stays internal and user-scoped. |
| `designs/mutations/markRefinementSeen:mark`               | Checks selected design ownership and root ownership before clearing the marker.                                         |
| `roomFlythroughs/queries/listCurrentUserFlythroughs:list` | User-scoped source designs and active job; related attempts belong to those designs through server-created references.  |
| `roomFlythroughs/mutations/startFlythrough:start`         | Checks design/root owner before creating a caller-owned job.                                                            |
| `roomFlythroughs/mutations/retrySavingFlythrough:retry`   | Checks flythrough owner before updating or scheduling.                                                                  |

Related-record projections in `designs/functions/toDesignDetail.ts` and flythrough
lists rely on the server-created job/design ownership relationship. Public callers
cannot rewrite those references. `finishDesignJob` writes ownership from the
original job and validates refinement source/root owners; generation and saving
operations are internal. Manually imported or edited production records still
need to preserve these relationships.

The other ten public RPC operations were also reviewed: `users/queries/getCurrentUser`,
all three user mutations, both custom-style queries, both custom-style mutations,
`customStyles/actions/analyzeInspiration`, and
`designJobs/actions/validateRoomPhoto`. Profile/style operations resolve the
caller; analysis actions inherit authentication from the internal
`generation/mutations/authorizeImageAnalysis` mutation before external AI calls.

### HTTP and secret boundaries

- `POST /room-photo` requires a JWT and synced user. Ownership registration and
  abandoned-upload cleanup are internal. `OPTIONS /room-photo` returns CORS
  headers without private data.
- `POST /private-media/resolve` requires both `MEDIA_PROXY_SECRET` and a user JWT.
  Its internal resolver checks record, related design/root ownership, and storage
  metadata. The app route streams the file without redirecting to storage.
- `src/features/media/server/*.server.ts` reads the media secret through
  `process.env`; errors returned by the proxy are generic. Authorization precedes
  HEAD, Range, and ETag responses.
- `vite.config.ts` has no custom `envPrefix`, whole-environment `define`, or
  `loadEnv` injection. Explicit browser configuration is limited to Convex URLs,
  the PostHog project key/host, and Clerk's publishable key. Verify that the
  PostHog key is an ingestion/project key, not a personal API key.
- `AI_GATEWAY_API_KEY` is read in Convex; `CLERK_SECRET_KEY` belongs to the Clerk
  server configuration. Neither has a `VITE_` prefix. The local env-name review
  found no secret-bearing `VITE_` variable. Only `.env.example` is tracked among
  the current `.env*` files, and its secret fields are empty/placeholders. Secret
  values were not printed or recorded.
- `getClerkAuth` returns the current caller's session token for authenticated
  SSR. A caller's JWT is a user credential, distinct from server/deployment
  secrets; do not include it in verification evidence.

## What to test on the deployed environment

### 1. Prepare two accounts

Use separate browser profiles for accounts A and B, plus a signed-out profile.
Both accounts must have completed account sync/onboarding on the same deployment.
Use disposable content: create one design per account, an iteration under A's
design, and an A-owned flythrough if available. Record A's design/root/iteration,
job, flythrough, and custom-style IDs from owner responses. IDs are fixtures,
not authentication credentials.

Use an A-owned failed job for retry/discard checks when available. Check denial
with completed jobs too: the error must be `Design job not found`, not an error
revealing the other account's status. Never test access with a deployment/admin
key, because it bypasses ordinary user authentication.

### 2. Call Convex directly as B

In B's browser console, initialize this helper. Set `convexUrl` to the **cloud**
URL used by the app's Convex network requests, ending in `.convex.cloud`.
The token stays in the helper and is never logged. If your Clerk setup uses a
default session token whose audience is already `convex`, use `getToken()`
instead of the template call.

```js
const convexUrl = 'https://YOUR-DEPLOYMENT.convex.cloud';
async function callConvex(kind, path, args = {}, authenticated = true) {
  const token = authenticated
    ? await window.Clerk.session.getToken({ template: 'convex' })
    : null;
  if (authenticated && !token) throw new Error('No user token available');
  const response = await fetch(`${convexUrl}/api/${kind}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ path, format: 'convex_encoded_json', args: [args] }),
  });
  return { httpStatus: response.status, result: await response.json() };
}
```

For example, replace the ID with A's real design ID:

```js
await callConvex('query', 'designs/queries/getCurrentUserDesign:get', {
  designId: 'ACCOUNT_A_DESIGN_ID',
});
```

Expected: `result.status === 'success'` with `result.value === null`.
For denied mutations, expect `result.status === 'error'` with the ownership
error below. HTTP status alone is insufficient for Convex RPC results.

Run the following with valid A-owned IDs while signed in as B:

| Kind / RPC path                                                    | Arguments                                                                  | Expected result                                         |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------- | ------------------------------------------------------- |
| query / `designJobs/queries/getDesignJob:get`                      | `{ designJobId: A_JOB }`                                                   | `null`                                                  |
| query / `designJobs/queries/resolveDesignChat:resolve`             | `{ chatId: A_JOB }`, then `{ chatId: A_DESIGN }`                           | `null` for both                                         |
| query / `designJobs/queries/getLatestRefinement:get`               | `{ rootDesignId: A_ROOT }`                                                 | `null`                                                  |
| query / `designs/queries/getCurrentUserDesign:get`                 | `{ designId: A_DESIGN }`, then A's iteration ID                            | `null`                                                  |
| query / `designs/queries/getConversationDesign:get`                | `{ rootDesignId: A_ROOT }`                                                 | `null`                                                  |
| query / `designs/queries/getConversationDesign:get`                | `{ rootDesignId: B_ROOT, selectedDesignId: A_ITERATION }`                  | `null`; verifies selection cannot cross owners          |
| query / `designs/queries/listDesignIterations:list`                | `{ rootDesignId: A_ROOT, paginationOpts: { numItems: 10, cursor: null } }` | `Design not found` error                                |
| mutation / `designJobs/mutations/retryDesignJob:retry`             | `{ designJobId: A_JOB }`                                                   | `Design job not found` error                            |
| mutation / `designJobs/mutations/discardFailedDesignJob:discard`   | `{ designJobId: A_JOB }`                                                   | `Design job not found` error                            |
| mutation / `designJobs/mutations/startDesignRefinement:start`      | `{ designId: A_DESIGN, request: 'Make the cushions blue' }`                | `Design not found` error                                |
| mutation / `designs/mutations/markRefinementSeen:mark`             | `{ designId: A_ITERATION }`                                                | `Design not found` error                                |
| mutation / `designs/mutations/deleteDesign:remove`                 | `{ designId: A_DESIGN, confirmation: 'delete' }`                           | `Design not found` error; A's disposable design remains |
| mutation / `roomFlythroughs/mutations/startFlythrough:start`       | `{ designId: A_DESIGN, cameraPath: 'glideForward' }`                       | `Design not found` error                                |
| mutation / `roomFlythroughs/mutations/retrySavingFlythrough:retry` | `{ flythroughId: A_FLYTHROUGH }`                                           | `Flythrough not found` error                            |
| query / `customStyles/queries/getStyle:get`                        | `{ styleId: A_STYLE }`                                                     | `null`                                                  |
| mutation / `customStyles/mutations/deleteStyle:remove`             | `{ styleId: A_STYLE }`                                                     | Style-unavailable error; A's style remains              |

Also call the no-argument active-job, sidebar, design-list, flythrough-list,
style-list, and current-user queries. Every returned resource must belong to B.
For design-list variants, check `conversationsOnly` true/false and both
`category: 'interior'` and `category: 'exterior'`.

With B having **no active new-design job**, check the upload/style parent boundary:

1. Capture valid `prepareDesignUpload:prepare` / `startDesignJob:start` arguments
   from B's normal workflow. Use the same valid brief, country, and budget.
2. Pass A's `customStyleId` to prepare and start: both must reject with the
   style-unavailable error.
3. Pass an A-owned `originalImageStorageId` to start, without a custom style:
   expect `Upload a new space photo before starting this design.`
4. Verify no B job or scheduled generation was created and A's upload is intact.
   An active-job early return is not evidence that the upload/style check passed.

Repeat RPC reads and denial mutations with the helper's fourth argument `false`
to omit authentication. Expect an authentication error and no data or writes.
Repeat owner reads as A to establish positive controls. After B's denial attempts,
refresh A's resources and confirm their content/status/history are unchanged.

### 3. Check private media

Use the full [private-media checklist](privateMedia.md#manual-verification),
including all original/generated/job/video variants that exist in the fixtures.
Copy A's app-relative `/api/media/...` URLs into B and the signed-out profile:

- B: 404 for GET, HEAD, Range, and conditional ETag requests; no file bytes or
  private metadata. Signed out: 401, including when reusing A's ETag.
- A: images/downloads work, video seeks with 206, HEAD returns metadata, unchanged
  ETag returns 304 after authorization. No redirect to a storage URL.
- In B's console, POST a valid media request to the matching `.convex.site`
  `/private-media/resolve` with B's JWT and **without** `X-Media-Proxy-Secret`:
  expect 403 and no storage location. An unconfigured deployment may return 503;
  that does not count as a successful configured-environment check.
- Call internal media/generation/saving operations through the public RPC
  endpoint with otherwise valid arguments: they must be unavailable publicly.

### 4. Check production secrets and browser output

Verify the actual Production environment in the app host and matching Convex
deployment, including separately configured Preview environments:

| Setting                                                                                                          | Required placement                                                                                                                        |
| ---------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `MEDIA_PROXY_SECRET`                                                                                             | Same secret of at least 32 characters on the app server and its matching Convex deployment; different between development and production. |
| `CLERK_SECRET_KEY`                                                                                               | App server environment only.                                                                                                              |
| `AI_GATEWAY_API_KEY`                                                                                             | Convex server environment only.                                                                                                           |
| Deployment/admin keys and any legacy `DESIGN_FINALIZER_SECRET`                                                   | Server credentials only; no browser prefix. The current source has no finalizer-secret consumer.                                          |
| `VITE_CONVEX_URL`, `VITE_CONVEX_SITE_URL`, `VITE_CLERK_PUBLISHABLE_KEY`, `VITE_POSTHOG_KEY`, `VITE_POSTHOG_HOST` | Public configuration; correct deployment and publishable/project keys.                                                                    |

On the production URL, inspect DevTools Sources and Network after loading the
landing page, signing in, viewing a design, refining it, and viewing/downloading
media. Inspect HTML/hydration responses, lazy-loaded JavaScript/source maps,
Convex responses, and error responses. Search for secret variable names and key
prefixes, then privately verify that **actual configured server-secret values**
do not occur in delivered content. A variable name alone is not a leaked value;
absence of names alone does not prove absence of values.

The browser must never receive the media proxy header/credential, AI gateway
credential, Clerk secret key, deployment key, gateway operation JSON, or raw
Convex `/api/storage/` URLs. Public Clerk keys and the current user's auth token
are expected. Exercise both successful and failed media/generation paths. Check
that no hosting rewrite/CDN rule bypasses `/api/media/**` authorization.

If you want local artifact inspection too, build the production app yourself and
inspect the browser assets, HTML, and source maps from that build. Inspecting
server output for secrets is not a browser-exposure test. A local build alone
does not verify the production host's environment or deployed output.

### 5. Previously exposed storage URLs

Old raw storage links remain usable until their old files are retired. Existing
ownership checks cannot revoke them. Follow the backup/copy/reference-update/
delete procedure in [privateMedia.md](privateMedia.md#existing-storage-urls-separate-migration-required)
if production has previously exposed URLs. After migration, confirm a previously
copied URL fails while the replacement protected media still works. If there was
no affected production content, record the evidence for that conclusion instead.

## Evidence required before closing NEW-10

Record the deployed commit and environments, verification date, accounts used
(non-sensitive labels), each check's expected/actual result, and any failed or
unavailable fixture. Record whether legacy URL migration was completed or
demonstrably unnecessary. Keep JWTs, cookies, secret values, and raw storage URLs
out of screenshots and issue comments. Both acceptance criteria remain pending
until deployed verification is recorded; this source review does not close them.
