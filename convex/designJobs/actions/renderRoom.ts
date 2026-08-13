'use node';

import { v } from 'convex/values';

import { internal } from '../../_generated/api';
import { internalAction } from '../../_generated/server';
import { renderRoomDesign } from '../../../src/features/design-chat/tools/renderRoomDesign';
import {
  createDesignRequestContext,
  loadDesignJobActionContext,
} from './designJobActionHelpers';

const maxGeneratedImageBytes = 12 * 1024 * 1024;
const allowedGeneratedImageMediaTypes = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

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

    if (actionContext.job.render) {
      return null;
    }

    if (
      !actionContext.job.analysis ||
      !actionContext.job.verifiedProducts ||
      !actionContext.job.plan
    ) {
      throw new Error('The design plan must finish before room rendering');
    }

    const requestContext = await createDesignRequestContext(
      actionContext,
      true,
    );
    const render = await renderRoomDesign(
      actionContext.job.analysis,
      actionContext.job.verifiedProducts.products,
      actionContext.job.plan,
      requestContext,
    );
    const mediaType = allowedGeneratedImageMediaTypes.find(
      (allowed) => allowed === render.mediaType,
    );
    const imageBytes = Buffer.from(render.base64, 'base64');

    if (
      !mediaType ||
      imageBytes.byteLength === 0 ||
      imageBytes.byteLength > maxGeneratedImageBytes
    ) {
      throw new Error('The generated room image was invalid');
    }

    const imageStorageId = await ctx.storage.store(
      new Blob([imageBytes], { type: mediaType }),
    );

    try {
      await ctx.runMutation(
        internal.designJobs.functions.updateDesignJob.update,
        {
          update: {
            kind: 'render',
            designJobId: args.designJobId,
            render: {
              imageStorageId,
              mediaType,
              alt: render.alt,
              prompt: render.prompt,
              productIds: render.productIds,
              warnings: render.warnings,
            },
          },
        },
      );
    } catch (error) {
      await ctx.storage.delete(imageStorageId);
      throw error;
    }

    return null;
  },
});
