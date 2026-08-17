import { type WorkflowId } from '@convex-dev/workflow';
import { v } from 'convex/values';

import { internal } from '../../_generated/api';
import { mutation } from '../../_generated/server';
import { countryValidator, imageMediaTypeValidator } from '../../schema/shared';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';
import { findActiveDesignJob } from '../functions/findActiveDesignJob';
import { designWorkflowManager } from '../workflowManager';
import { requireBoundedText } from '../../../shared/boundedText';

const maximumOriginalImageBytes = 12 * 1024 * 1024;
const minimumBudget = 100;
const maximumBudget = 100_000;

export const start = mutation({
  args: {
    brief: v.string(),
    region: countryValidator,
    budget: v.number(),
    styleName: v.optional(v.string()),
    originalImageStorageId: v.id('_storage'),
    originalImageMediaType: imageMediaTypeValidator,
  },
  returns: v.object({
    designJobId: v.id('designJobs'),
    started: v.boolean(),
  }),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const activeJob = await findActiveDesignJob(ctx, user._id);

    if (activeJob) {
      if (activeJob.originalImageStorageId !== args.originalImageStorageId) {
        await ctx.storage.delete(args.originalImageStorageId);
      }

      return {
        designJobId: activeJob._id,
        started: false,
      };
    }

    validateRequest(args);

    const imageMetadata = await ctx.db.system.get(
      '_storage',
      args.originalImageStorageId,
    );

    if (
      !imageMetadata ||
      imageMetadata.size === 0 ||
      imageMetadata.size > maximumOriginalImageBytes ||
      imageMetadata.contentType !== args.originalImageMediaType
    ) {
      throw new Error('The uploaded room image is invalid');
    }

    const now = Date.now();
    const designJobId = await ctx.db.insert('designJobs', {
      userId: user._id,
      status: 'queued',
      progress: 'queued',
      brief: args.brief.trim(),
      region: args.region,
      budget: args.budget,
      styleName: args.styleName?.trim(),
      originalImageStorageId: args.originalImageStorageId,
      originalImageMediaType: args.originalImageMediaType,
      updatedAt: now,
    });
    const workflowId: WorkflowId = await designWorkflowManager.start(
      ctx,
      internal.designJobs.workflow.generateDesign,
      { designJobId },
      {
        onComplete: internal.designJobs.mutations.handleWorkflowComplete.handle,
        context: { designJobId },
        startAsync: true,
      },
    );

    await ctx.db.patch(designJobId, { workflowId });

    return {
      designJobId,
      started: true,
    };
  },
});

function validateRequest(args: {
  brief: string;
  budget: number;
  styleName?: string;
}) {
  requireBoundedText(args.brief, 'design brief', 1, 4_000);

  if (args.styleName !== undefined) {
    requireBoundedText(args.styleName, 'style name', 1, 100);
  }

  if (
    !Number.isFinite(args.budget) ||
    args.budget < minimumBudget ||
    args.budget > maximumBudget
  ) {
    throw new Error('The room budget is outside the supported range');
  }
}
