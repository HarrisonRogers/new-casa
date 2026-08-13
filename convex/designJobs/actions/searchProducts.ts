'use node';

import { v } from 'convex/values';

import { internal } from '../../_generated/api';
import { internalAction } from '../../_generated/server';
import { createTextRequestPacer } from '../../../src/features/design-chat/rateLimit/createTextRequestPacer';
import { searchAffordableProducts } from '../../../src/features/design-chat/tools/searchAffordableProducts';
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

    if (actionContext.job.productSearch) {
      return null;
    }

    if (!actionContext.job.analysis) {
      throw new Error('Room analysis must finish before product search');
    }

    const requestContext = await createDesignRequestContext(
      actionContext,
      false,
    );
    const productSearch = await searchAffordableProducts(
      actionContext.job.analysis,
      requestContext,
      createTextRequestPacer(),
    );

    await ctx.runMutation(
      internal.designJobs.functions.updateDesignJob.update,
      {
        update: {
          kind: 'productSearch',
          designJobId: args.designJobId,
          productSearch,
        },
      },
    );
    return null;
  },
});
