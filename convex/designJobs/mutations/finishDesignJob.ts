import { v } from 'convex/values';

import { requireBoundedText } from '../../../shared/boundedText';
import { countryOptions } from '../../../shared/countries';
import { internalMutation } from '../../_generated/server';
import { designJobFailureCodeValidator } from '../../schema/designJobs';
import { imageMediaTypeValidator } from '../../schema/shared';
import { clearActiveDesignJob } from '../functions/findActiveDesignJob';

const generationResultValidator = v.union(
  v.object({
    kind: v.literal('success'),
    title: v.string(),
    summary: v.string(),
    estimatedTotal: v.number(),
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

function validateSuccessfulResult(result: {
  title: string;
  summary: string;
  estimatedTotal: number;
  imageAlt: string;
  warnings: string[];
}) {
  requireBoundedText(result.title, 'design title', 1, 160);
  requireBoundedText(result.summary, 'design summary', 1, 4_000);
  requireBoundedText(result.imageAlt, 'image alt text', 1, 500);

  if (
    !Number.isSafeInteger(result.estimatedTotal) ||
    result.estimatedTotal <= 0 ||
    result.estimatedTotal > 1_000_000_000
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
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const job = await ctx.db.get('designJobs', args.designJobId);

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

    validateSuccessfulResult(args.result);

    if (!job) {
      await ctx.storage.delete(args.result.finalImageStorageId);
      return null;
    }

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
    const saveKey = String(job._id);
    const existingDesign = await ctx.db
      .query('designs')
      .withIndex('by_userId_and_saveKey', (index) =>
        index.eq('userId', job.userId).eq('saveKey', saveKey),
      )
      .unique();
    const designResult = {
      userId: job.userId,
      title: args.result.title,
      concept: job.brief,
      summary: args.result.summary,
      region: job.region,
      styleName: job.styleName,
      customStyleId: job.customStyleId,
      styleSnapshot: job.styleSnapshot,
      originalImageId: job.originalImageStorageId,
      finalImageStorageId: args.result.finalImageStorageId,
      finalImageMediaType: args.result.finalImageMediaType,
      imageAlt: args.result.imageAlt,
      estimatedTotal: args.result.estimatedTotal,
      currency: currencyForRegion(job.region),
      warnings: args.result.warnings,
      saveKey,
      updatedAt: now,
    };
    let designId;

    if (existingDesign) {
      await ctx.db.patch(existingDesign._id, designResult);
      designId = existingDesign._id;

      if (
        existingDesign.finalImageStorageId !== args.result.finalImageStorageId
      ) {
        await ctx.storage.delete(existingDesign.finalImageStorageId);
      }
    } else {
      designId = await ctx.db.insert('designs', designResult);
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
