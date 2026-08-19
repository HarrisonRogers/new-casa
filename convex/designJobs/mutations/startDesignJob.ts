import { v } from 'convex/values';

import { validateDesignJobRequest } from '../../../shared/designJobRequest';
import { internal } from '../../_generated/api';
import { mutation } from '../../_generated/server';
import { countryValidator, imageMediaTypeValidator } from '../../schema/shared';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';
import {
  findActiveDesignJob,
  setActiveDesignJob,
} from '../functions/findActiveDesignJob';

export const start = mutation({
  args: {
    brief: v.string(),
    region: countryValidator,
    budget: v.number(),
    styleName: v.optional(v.string()),
    originalImageStorageId: v.id('_storage'),
    originalImageBytes: v.number(),
    originalImageMediaType: imageMediaTypeValidator,
  },
  returns: v.id('designJobs'),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const activeJob = await findActiveDesignJob(ctx, user);

    if (activeJob) {
      if (user.activeDesignJobId !== activeJob._id) {
        await setActiveDesignJob(ctx, user._id, activeJob._id);
      }

      // The incoming storage ID is not trusted or associated with this user.
      // Leave it orphaned rather than risk deleting another user's file.
      return activeJob._id;
    }

    validateDesignJobRequest(args);

    const imageMetadata = await ctx.db.system.get(
      '_storage',
      args.originalImageStorageId,
    );

    if (
      !imageMetadata ||
      imageMetadata.size === 0 ||
      imageMetadata.size !== args.originalImageBytes ||
      imageMetadata.contentType !== args.originalImageMediaType
    ) {
      // This ID is client-supplied, so deleting it here could remove another
      // user's file. Valid requests are checked before an upload URL is issued.
      throw new Error('The uploaded room image is invalid');
    }

    const now = Date.now();
    const designJobId = await ctx.db.insert('designJobs', {
      userId: user._id,
      status: 'running',
      brief: args.brief.trim(),
      region: args.region,
      budget: args.budget,
      styleName: args.styleName?.trim(),
      originalImageStorageId: args.originalImageStorageId,
      updatedAt: now,
    });
    await setActiveDesignJob(ctx, user._id, designJobId);
    await ctx.scheduler.runAfter(
      0,
      internal.designJobs.actions.generateDesign.generate,
      { designJobId },
    );

    return designJobId;
  },
});
