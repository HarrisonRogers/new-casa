import { v } from 'convex/values';

import { requireBoundedText } from '../../../shared/boundedText';
import { countryOptions } from '../../../shared/countries';
import { internalMutation } from '../../_generated/server';
import { designJobFailureCodeValidator } from '../../schema/designJobs';
import { imageMediaTypeValidator } from '../../schema/shared';
import { clearActiveDesignJob } from '../functions/findActiveDesignJob';
import { getDesignConversationId } from '../../designs/functions/getDesignConversationId';

const generationResultValidator = v.union(
  v.object({
    kind: v.literal('success'),
    title: v.string(),
    summary: v.string(),
    estimatedTotal: v.optional(v.number()),
    finalImageStorageId: v.id('_storage'),
    finalImageMediaType: imageMediaTypeValidator,
    imageAlt: v.string(),
    warnings: v.array(v.string()),
  }),
  v.object({
    kind: v.literal('failed'),
    failureCode: v.optional(designJobFailureCodeValidator),
    errorMessage: v.string(),
    finalImageStorageId: v.optional(v.id('_storage')),
  }),
);

function validateSuccessfulResult(
  result: {
    title: string;
    summary: string;
    estimatedTotal?: number;
    imageAlt: string;
    warnings: string[];
  },
  isRefinement: boolean,
) {
  requireBoundedText(result.title, 'design title', 1, 160);
  requireBoundedText(result.summary, 'design summary', 1, 4_000);
  requireBoundedText(result.imageAlt, 'image alt text', 1, 500);

  // Only initial generations run cost analysis; refinements save image edits.
  if (
    !isRefinement &&
    (result.estimatedTotal === undefined ||
      !Number.isSafeInteger(result.estimatedTotal) ||
      result.estimatedTotal < 1 ||
      result.estimatedTotal > 1_000_000_000)
  ) {
    throw new Error('The estimated design total is invalid');
  }

  if (result.warnings.length > 20) {
    throw new Error('The generated image contains too many warnings');
  }

  for (const warning of result.warnings) {
    requireBoundedText(warning, 'image warning', 1, 1_000);
  }
}

function currencyForRegion(region: (typeof countryOptions)[number]['name']) {
  const country = countryOptions.find((option) => option.name === region);

  if (!country) {
    throw new Error('Unsupported region');
  }

  return country.currency;
}

export const finish = internalMutation({
  args: {
    designJobId: v.id('designJobs'),
    result: generationResultValidator,
    expectedUpdatedAt: v.optional(v.number()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const job = await ctx.db.get('designJobs', args.designJobId);

    // A late result from a timed-out attempt must not replace a newer retry.
    if (
      args.expectedUpdatedAt !== undefined &&
      job?.updatedAt !== args.expectedUpdatedAt
    ) {
      if (args.result.finalImageStorageId) {
        const saved = job?.designId
          ? await ctx.db.get('designs', job.designId)
          : null;
        if (saved?.finalImageStorageId !== args.result.finalImageStorageId)
          await ctx.storage.delete(args.result.finalImageStorageId);
      }
      return null;
    }

    if (args.result.kind === 'failed') {
      requireBoundedText(args.result.errorMessage, 'error message', 1, 1_000);

      if (!job) {
        if (args.result.finalImageStorageId) {
          await ctx.storage.delete(args.result.finalImageStorageId);
        }

        return null;
      }

      if (job.status === 'completed') {
        await clearActiveDesignJob(ctx, job.userId, job._id);
        return null;
      }

      if (args.result.finalImageStorageId) {
        await ctx.storage.delete(args.result.finalImageStorageId);
      }

      await ctx.db.patch(job._id, {
        status: 'failed',
        failureCode: args.result.failureCode,
        errorMessage: args.result.errorMessage,
        updatedAt: Date.now(),
      });
      await clearActiveDesignJob(ctx, job.userId, job._id);

      return null;
    }

    if (!job) {
      await ctx.storage.delete(args.result.finalImageStorageId);
      return null;
    }

    validateSuccessfulResult(args.result, Boolean(job.refinement));

    if (job.status === 'completed') {
      await clearActiveDesignJob(ctx, job.userId, job._id);
      const savedDesign = job.designId
        ? await ctx.db.get('designs', job.designId)
        : null;

      if (
        savedDesign?.finalImageStorageId !== args.result.finalImageStorageId
      ) {
        await ctx.storage.delete(args.result.finalImageStorageId);
      }

      return null;
    }

    const now = Date.now();
    const source = job.refinement
      ? await ctx.db.get('designs', job.refinement.sourceDesignId)
      : null;
    const root = job.refinement
      ? await ctx.db.get('designs', job.refinement.rootDesignId)
      : null;
    if (
      job.refinement &&
      (!source ||
        !root ||
        source.userId !== job.userId ||
        root.userId !== job.userId)
    ) {
      // The root may have been deleted while rendering. Discard the late
      // upload instead of leaving an orphan or recreating a deleted version.
      await ctx.storage.delete(args.result.finalImageStorageId);
      await clearActiveDesignJob(ctx, job.userId, job._id);
      await ctx.db.delete(job._id);
      return null;
    }
    const saveKey = String(job._id);
    const existingDesign = await ctx.db
      .query('designs')
      .withIndex('by_userId_and_saveKey', (index) =>
        index.eq('userId', job.userId).eq('saveKey', saveKey),
      )
      .unique();
    const designResult = {
      userId: job.userId,
      category: source?.category ?? job.category ?? 'interior',
      title: args.result.title,
      concept: job.brief,
      summary: args.result.summary,
      region: job.region,
      styleName: job.styleName,
      customStyleId: job.customStyleId,
      styleSnapshot: job.styleSnapshot,
      originalImageId: job.refinement
        ? source?.originalImageId
        : job.originalImageStorageId,
      finalImageStorageId: args.result.finalImageStorageId,
      finalImageMediaType: args.result.finalImageMediaType,
      imageAlt: args.result.imageAlt,
      estimatedTotal: job.refinement ? undefined : args.result.estimatedTotal,
      currency: currencyForRegion(job.region),
      warnings: args.result.warnings,
      saveKey,
      updatedAt: now,
      sidebarActivityAt: root ? undefined : now,
      conversationId: root ? await getDesignConversationId(ctx, root) : job._id,
      rootDesignId: job.refinement?.rootDesignId,
      parentDesignId: job.refinement?.sourceDesignId,
      refinementRequest: job.refinement?.request,
      versionNumber: root ? (root.refinementCount ?? 0) + 2 : undefined,
    };
    let designId;

    if (existingDesign) {
      designId = existingDesign._id;

      if (
        existingDesign.finalImageStorageId !== args.result.finalImageStorageId
      ) {
        await ctx.storage.delete(args.result.finalImageStorageId);
      }
    } else {
      designId = await ctx.db.insert('designs', designResult);
      if (root) {
        // Keep the finished space near the top and unread until this exact image
        // is viewed. Store activity separately from the library's design order.
        await ctx.db.patch(root._id, {
          refinementCount: (root.refinementCount ?? 0) + 1,
          sidebarActivityAt: now,
          unseenRefinementId: designId,
        });
      }
    }

    await ctx.db.patch(job._id, {
      designId,
      status: 'completed',
      failureCode: undefined,
      errorMessage: undefined,
      updatedAt: now,
    });
    await clearActiveDesignJob(ctx, job.userId, job._id);

    return null;
  },
});
