import { v } from 'convex/values';

import { countryOptions } from '../../../shared/countries';
import { internalMutation } from '../../_generated/server';

export const save = internalMutation({
  args: {
    designJobId: v.id('designJobs'),
  },
  returns: v.id('designs'),
  handler: async (ctx, args) => {
    const job = await ctx.db.get('designJobs', args.designJobId);

    if (!job) {
      throw new Error('Design job not found');
    }

    if (!job.projectMetadata || !job.renderedImage) {
      throw new Error('Design generation is incomplete');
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
      title: job.projectMetadata.title,
      concept: job.brief,
      summary: job.projectMetadata.summary,
      region: job.region,
      styleName: job.styleName,
      originalImageId: job.originalImageStorageId,
      finalImageStorageId: job.renderedImage.finalImageStorageId,
      finalImageMediaType: job.renderedImage.finalImageMediaType,
      imageAlt: job.renderedImage.imageAlt,
      estimatedTotal: 0,
      currency: currencyForRegion(job.region),
      productIds: [],
      productSnapshots: [],
      warnings: job.renderedImage.warnings,
      saveKey,
      updatedAt: now,
    };
    let designId;

    if (existingDesign) {
      await ctx.db.patch(existingDesign._id, designResult);
      designId = existingDesign._id;

      if (
        existingDesign.finalImageStorageId !==
        job.renderedImage.finalImageStorageId
      ) {
        await ctx.storage.delete(existingDesign.finalImageStorageId);
      }

      if (
        existingDesign.originalImageId &&
        existingDesign.originalImageId !== job.originalImageStorageId
      ) {
        await ctx.storage.delete(existingDesign.originalImageId);
      }
    } else {
      designId = await ctx.db.insert('designs', designResult);
    }

    await ctx.db.patch(job._id, {
      designId,
      progress: 'saving',
      updatedAt: now,
    });

    return designId;
  },
});

function currencyForRegion(region: (typeof countryOptions)[number]['name']) {
  const country = countryOptions.find((option) => option.name === region);

  if (!country) {
    throw new Error('Unsupported region');
  }

  return country.currency;
}
