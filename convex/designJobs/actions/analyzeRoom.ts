'use node';

import { v } from 'convex/values';

import { internal } from '../../_generated/api';
import { internalAction } from '../../_generated/server';
import { createTextRequestPacer } from '../../../src/features/design-chat/rateLimit/createTextRequestPacer';
import { analyzeDormRoom } from '../../../src/features/design-chat/tools/analyzeDormRoom';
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

    if (actionContext.job.analysis) {
      return null;
    }

    const requestContext = await createDesignRequestContext(
      actionContext,
      true,
    );
    const analysis = await analyzeDormRoom(
      requestContext,
      createTextRequestPacer(),
    );

    await ctx.runMutation(
      internal.designJobs.functions.updateDesignJob.update,
      {
        update: {
          kind: 'analysis',
          designJobId: args.designJobId,
          analysis,
        },
      },
    );
    return null;
  },
});
