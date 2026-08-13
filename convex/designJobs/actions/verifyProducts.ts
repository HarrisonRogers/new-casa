'use node';

import { v } from 'convex/values';

import { internal } from '../../_generated/api';
import { internalAction } from '../../_generated/server';
import { createTextRequestPacer } from '../../../src/features/design-chat/rateLimit/createTextRequestPacer';
import { verifyProductListings } from '../../../src/features/design-chat/tools/verifyProductListings';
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

    if (actionContext.job.verifiedProducts) {
      return null;
    }

    if (!actionContext.job.analysis || !actionContext.job.productSearch) {
      throw new Error('Product search must finish before verification');
    }

    const requestContext = await createDesignRequestContext(
      actionContext,
      false,
    );
    const verifiedProducts = await verifyProductListings(
      actionContext.job.analysis,
      actionContext.job.productSearch.products,
      requestContext,
      createTextRequestPacer(),
    );

    await ctx.runMutation(
      internal.designJobs.functions.updateDesignJob.update,
      {
        update: {
          kind: 'verifiedProducts',
          designJobId: args.designJobId,
          verifiedProducts,
        },
      },
    );
    return null;
  },
});
