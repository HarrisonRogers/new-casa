# Server-side generation controls

Implements [NEW-6](https://linear.app/new-casa/issue/NEW-6/add-a-server-side-generation-kill-switch-and-enforce-limits).

## Global switch

Set `AI_GENERATION_ENABLED` in the **Convex deployment's environment variables**:

| Value                                | Behavior                                                            |
| ------------------------------------ | ------------------------------------------------------------------- |
| `true`                               | Authenticated generation requests may proceed within server limits. |
| `false`, missing, or any other value | Pause all new AI calls.                                             |

The value is deliberately strict and defaults to paused. Configure `true` on
each intended deployment when rolling out this change. Use the Convex dashboard
for the selected deployment to pause or resume it without changing frontend code.
Setting the value only in the web app's environment or `.env.local` does not
configure the Convex backend. Never expose it as a `VITE_` variable.

The switch covers new indoor/outdoor designs, refinements, generation retries,
flythrough submissions, room-photo validation, and inspiration analysis. It has
no dependency on browser feature flags or an external flag service. No public
endpoint accepts a flag, quota override, or user ID to authorize generation.

Requests are checked in the mutation that accepts the attempt. Scheduled actions
also read the current switch through an internal query immediately before each
application-level AI call. This includes the second refinement-planning attempt,
image rendering, and design metadata analysis; a long-running action does not
rely on its initial environment snapshot. A failed switch lookup prevents the
paid call as well.

Pausing cannot cancel a provider request already submitted, including its
provider-managed fallbacks. A switch change after the final check can also race
with submission. The next application-level AI call checks again. Queued designs
and unsubmitted flythroughs fail with a temporary-pause message and do not resume
automatically. Saved designs and original photos remain available. Existing video
operations continue polling and saving, and retry-saving remains available because
it cannot submit another generation.

## Server limits

Limits are defined in `convex/generation/functions/consumeGenerationAllowance.ts`
and enforced by the existing Convex rate-limiter component. These are per-user
attempt limits, not currency budgets:

| Workload                         | Allowance                                                                                       |
| -------------------------------- | ----------------------------------------------------------------------------------------------- |
| New designs, including retries   | 10 per hour                                                                                     |
| Refinements, including retries   | 10 per hour (existing limit retained)                                                           |
| New flythroughs                  | 3 per hour                                                                                      |
| Standalone room-photo validation | 20 per hour and a token bucket refilling at 2 per minute, capacity 2                            |
| Inspiration analysis             | 20 per hour and a token bucket refilling at 2 per minute, capacity 2 (existing limits retained) |

The new limits are initial defaults; NEW-6 does not specify numerical quotas.
The hourly limits use fixed windows managed by the component, not rolling windows.
Room validation and metadata generated inside a design attempt are covered by its
design allowance, rather than consuming another standalone analysis allowance.
An accepted attempt consumes its allowance even if the provider fails or the
switch is paused before its worker runs. No automatic quota refund is made.

Allowance updates and job scheduling share one mutation transaction. A blocked
request rolls back its job, upload claim, preference changes, and quota updates.
Image-analysis actions authorize through an internal mutation that derives the
user from authentication and commits both counters together before calling AI.
Existing limiter names are retained, so current counters survive this change.
Returning an already-active job consumes no extra allowance or provider spend.
Existing concurrency restrictions remain in place.

## Verification record

Local checks on 2026-09-27:

- `tsc --noEmit` passed.
- ESLint passed for all changed application TypeScript files.
- Reviewed all `generateText`, `generateImage`, and `startVideo` call sites for
  the current-switch guard, and all public generation/retry entry points for
  authentication, ownership, and transactional limits.

No build, new tests, deployment command, or paid runtime verification was run.
The following runtime checks remain for the user on a development deployment:

1. Set the switch to `false`. With browser flags forced on, call the public
   start-design, retry-design, start-refinement, start-flythrough, validate-photo,
   and analyze-inspiration functions directly using valid authenticated inputs.
   Expect a pause error, no new job/schedule or quota consumption, and no provider
   request. Repeat with a missing value and an invalid value such as `TRUE`.
2. Set it to `true`. Confirm each workload can run. Exhaust the relevant allowance,
   including failed attempts and retries, then call the same endpoint directly.
   Expect a limit error with a retry delay and no additional job/provider request.
   Browser flags being enabled, stale, disabled, or unavailable must not change
   server authorization. These checks can incur AI costs up to the listed limits.
3. Send concurrent requests near a limit. Confirm accepted attempts never exceed
   the allowance, blocked transactions leave no partial rows/counters, duplicate
   starts return the active job, and a different authenticated user has an
   independent allowance. Unauthenticated and wrong-owner requests must fail.
4. Pause after accepting a job but before its next paid step. Confirm queued jobs
   fail with the pause message and no subsequent AI call starts. Also pause while
   photo validation, refinement planning, or rendering is running: the next
   application-level call must stop, including the refinement planner's retry.
5. Pause after a flythrough's provider operation has been saved. Confirm polling,
   downloading, and retry-saving that existing operation still work without a
   second `startVideo` call. Confirm saved designs remain readable/downloadable.
6. Resume with `true`. Confirm manual retries work when allowance remains and
   consume the same allowance as initial attempts; paused work must not restart
   automatically.
