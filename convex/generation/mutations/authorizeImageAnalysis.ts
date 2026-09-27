import { v } from 'convex/values';
import { internalMutation } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';
import { consumeGenerationAllowance } from '../functions/consumeGenerationAllowance';

/** Public actions inherit authentication here; callers cannot supply a user or
 * a feature flag. Counters commit before any external model call is made. */
export const authorize = internalMutation({
  args: {
    workload: v.union(v.literal('roomValidation'), v.literal('inspiration')),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    await consumeGenerationAllowance(ctx, user._id, args.workload);
    return null;
  },
});
