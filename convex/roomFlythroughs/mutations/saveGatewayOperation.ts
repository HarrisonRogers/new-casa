import { v } from 'convex/values';
import { z } from 'zod';

import { requireBoundedText } from '../../../shared/boundedText';
import { internalMutation } from '../../_generated/server';

/**
 * Saves the Gateway model and operation reference after a render is submitted.
 * Preserves the first reference so later checks and saving retries use the same job.
 */
export const save = internalMutation({
  args: {
    flythroughId: v.id('roomFlythroughs'),
    gatewayModel: v.string(),
    gatewayOperationJson: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const flythrough = await ctx.db.get('roomFlythroughs', args.flythroughId);

    if (!flythrough || flythrough.status !== 'running') {
      return null;
    }

    requireBoundedText(
      args.gatewayOperationJson,
      'Gateway operation',
      1,
      32_000,
    );
    z.json().parse(JSON.parse(args.gatewayOperationJson));

    // Never replace a Gateway job we have already recorded.
    if (flythrough.gatewayOperationJson !== undefined) {
      return null;
    }

    await ctx.db.patch(flythrough._id, {
      gatewayModel: args.gatewayModel,
      gatewayOperationJson: args.gatewayOperationJson,
      updatedAt: Date.now(),
    });

    return null;
  },
});
