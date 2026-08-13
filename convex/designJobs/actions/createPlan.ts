'use node';

import { v } from 'convex/values';

import { internal } from '../../_generated/api';
import { internalAction } from '../../_generated/server';
import { createTextRequestPacer } from '../../../src/features/design-chat/rateLimit/createTextRequestPacer';
import { createRoomDesignPlan } from '../../../src/features/design-chat/tools/createRoomDesignPlan';
import {
  createDesignRequestContext,
  loadDesignJobActionContext,
} from './designJobActionHelpers';

export const run = internalAction({
  args: {
    designJobId: v.id('designJobs'),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const actionContext = await loadDesignJobActionContext(
      ctx,
      args.designJobId,
    );

    if (actionContext.job.plan) {
      return null;
    }

    if (!actionContext.job.analysis || !actionContext.job.verifiedProducts) {
      throw new Error(
        'Product verification must finish before design planning',
      );
    }

    const requestContext = await createDesignRequestContext(
      actionContext,
      false,
    );
    const plan = await createRoomDesignPlan(
      actionContext.job.analysis,
      actionContext.job.verifiedProducts.products,
      requestContext,
      createTextRequestPacer(),
    );

    await ctx.runMutation(
      internal.designJobs.functions.updateDesignJob.update,
      {
        update: {
          kind: 'plan',
          designJobId: args.designJobId,
          plan,
        },
      },
    );
    return null;
  },
});
