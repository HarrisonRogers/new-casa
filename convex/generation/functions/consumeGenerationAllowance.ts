import { HOUR, MINUTE, RateLimiter } from '@convex-dev/rate-limiter';
import { ConvexError } from 'convex/values';
import { components } from '../../_generated/api';
import type { Id } from '../../_generated/dataModel';
import type { MutationCtx } from '../../_generated/server';
import { requireGenerationEnabled } from './generationPolicy';

// Keep existing limiter names so deploying the guard never resets allowances.
const limiter = new RateLimiter(components.rateLimiter, {
  designs: { kind: 'fixed window', rate: 10, period: HOUR },
  refinements: { kind: 'fixed window', rate: 10, period: HOUR },
  flythroughs: { kind: 'fixed window', rate: 3, period: HOUR },
  roomValidationBurst: {
    kind: 'token bucket',
    rate: 2,
    period: MINUTE,
    capacity: 2,
  },
  roomValidationHourly: { kind: 'fixed window', rate: 20, period: HOUR },
  inspirationBurst: {
    kind: 'token bucket',
    rate: 2,
    period: MINUTE,
    capacity: 2,
  },
  inspirationHourly: { kind: 'fixed window', rate: 20, period: HOUR },
});

const workloadLimits = {
  design: ['designs'],
  refinement: ['refinements'],
  flythrough: ['flythroughs'],
  roomValidation: ['roomValidationBurst', 'roomValidationHourly'],
  inspiration: ['inspirationBurst', 'inspirationHourly'],
} as const;

/** Must run in the mutation that accepts the attempt. All allowance updates
 * roll back together if any limit or subsequent job/scheduling write fails.
 * userId must come from authentication or an ownership-checked stored job. */
export async function consumeGenerationAllowance(
  ctx: MutationCtx,
  userId: Id<'users'>,
  workload: keyof typeof workloadLimits,
) {
  requireGenerationEnabled();
  for (const name of workloadLimits[workload]) {
    const result = await limiter.limit(ctx, name, { key: userId });
    if (!result.ok) {
      throw new ConvexError(
        `You have reached the limit for this AI feature. Please try again in ${Math.ceil(result.retryAfter / 1000)} seconds.`,
      );
    }
  }
}
