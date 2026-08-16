import { v } from 'convex/values';

import { countryOptions } from '../../../shared/countries';
import { requireBoundedText } from '../../../shared/boundedText';
import { internalMutation } from '../../_generated/server';
import { requireDesignOwner } from '../functions/requireDesignOwner';
import {
  saveDesignResultArgsValidator,
  type SaveDesignResultArgs,
} from '../validators/saveDesignResult';

export const save = internalMutation({
  args: saveDesignResultArgsValidator.fields,
  returns: v.object({
    designId: v.id('designs'),
    replacedImageStorageId: v.union(v.id('_storage'), v.null()),
    replacedOriginalImageId: v.union(v.id('_storage'), v.null()),
  }),
  handler: async (ctx, args) => {
    validateDesignResult(args);

    const owner = await requireDesignOwner(ctx);
    const now = Date.now();
    const existingDesign = await ctx.db
      .query('designs')
      .withIndex('by_userId_and_saveKey', (query) =>
        query.eq('userId', owner._id).eq('saveKey', args.saveKey),
      )
      .unique();
    const designResult = {
      userId: owner._id,
      title: args.title,
      concept: args.concept,
      summary: args.summary,
      region: args.region,
      styleName: args.styleName,
      originalImageId: args.originalImageId,
      finalImageStorageId: args.finalImageStorageId,
      finalImageMediaType: args.finalImageMediaType,
      imageAlt: args.imageAlt,
      estimatedTotal: 0,
      currency: currencyForRegion(args.region),
      productIds: [],
      productSnapshots: [],
      warnings: args.warnings,
      saveKey: args.saveKey,
      updatedAt: now,
    };

    if (existingDesign) {
      await ctx.db.patch(existingDesign._id, designResult);

      return {
        designId: existingDesign._id,
        replacedImageStorageId:
          existingDesign.finalImageStorageId === args.finalImageStorageId
            ? null
            : existingDesign.finalImageStorageId,
        replacedOriginalImageId:
          existingDesign.originalImageId === args.originalImageId
            ? null
            : (existingDesign.originalImageId ?? null),
      };
    }

    return {
      designId: await ctx.db.insert('designs', designResult),
      replacedImageStorageId: null,
      replacedOriginalImageId: null,
    };
  },
});

function validateDesignResult(args: SaveDesignResultArgs) {
  requireBoundedText(args.saveKey, 'save key', 1, 128);
  requireBoundedText(args.title, 'title', 1, 160);
  requireBoundedText(args.concept, 'concept', 1, 2_000);
  requireBoundedText(args.summary, 'summary', 1, 4_000);
  requireBoundedText(args.imageAlt, 'image alt text', 1, 500);

  if (args.styleName !== undefined) {
    requireBoundedText(args.styleName, 'style name', 1, 100);
  }

  if (args.warnings.length > 20) {
    throw new Error('A saved design contains too many warnings');
  }

  for (const warning of args.warnings) {
    requireBoundedText(warning, 'warning', 1, 1_000);
  }
}

function currencyForRegion(region: SaveDesignResultArgs['region']) {
  const country = countryOptions.find((option) => option.name === region);

  if (!country) {
    throw new Error('Unsupported region');
  }

  return country.currency;
}
