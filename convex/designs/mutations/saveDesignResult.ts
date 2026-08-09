import { v } from 'convex/values';

import { type Doc, type Id } from '../../_generated/dataModel';
import { internalMutation } from '../../_generated/server';
import { requireDesignOwner } from '../functions/requireDesignOwner';
import {
  saveDesignResultArgsValidator,
  type SaveDesignResultArgs,
} from '../validators/saveDesignResult';
import {
  normalizeVerifiedProduct,
  upsertVerifiedProduct,
} from '../../products/functions/upsertVerifiedProduct';

const maxProducts = 8;

export const save = internalMutation({
  args: saveDesignResultArgsValidator.fields,
  returns: v.object({
    designId: v.id('designs'),
    replacedImageStorageId: v.union(v.id('_storage'), v.null()),
  }),
  handler: async (ctx, args) => {
    validateDesignResult(args);

    const normalizedProducts = args.products.map(normalizeVerifiedProduct);
    const temporaryIds = new Set(
      normalizedProducts.map(({ product }) => product.temporaryId),
    );
    const identityKeys = new Set(
      normalizedProducts.map(({ identity }) => identity.identityKey),
    );

    if (
      temporaryIds.size !== normalizedProducts.length ||
      identityKeys.size !== normalizedProducts.length
    ) {
      throw new Error('Saved designs require unique verified products');
    }

    const owner = await requireDesignOwner(ctx);
    const now = Date.now();
    const productIds: Array<Id<'products'>> = [];
    const productSnapshots: Doc<'designs'>['productSnapshots'] = [];

    for (const normalizedProduct of normalizedProducts) {
      const { product, identity } = normalizedProduct;
      const productId = await upsertVerifiedProduct(
        ctx,
        normalizedProduct,
        args.region,
        now,
      );

      productIds.push(productId);
      productSnapshots.push({
        productId,
        name: product.name,
        category: product.category,
        retailer: product.retailer,
        price: product.price,
        currency: product.currency,
        availability: product.availability,
        canonicalUrl: identity.canonicalUrl,
        imageUrl: product.imageUrl,
        dimensions: product.dimensions,
        lastVerifiedAt: product.lastVerifiedAt,
        placement: product.placement,
        purpose: product.purpose,
        whyItFits: product.whyItFits,
      });
    }

    const estimatedTotal = Number(
      productSnapshots
        .reduce((total, snapshot) => total + snapshot.price, 0)
        .toFixed(2),
    );
    const currency = productSnapshots[0].currency;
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
      finalImageStorageId: args.finalImageStorageId,
      finalImageMediaType: args.finalImageMediaType,
      imageAlt: args.imageAlt,
      estimatedTotal,
      currency,
      productIds,
      productSnapshots,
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
      };
    }

    return {
      designId: await ctx.db.insert('designs', designResult),
      replacedImageStorageId: null,
    };
  },
});

function validateDesignResult(args: SaveDesignResultArgs) {
  if (args.products.length < 1 || args.products.length > maxProducts) {
    throw new Error('A saved design must contain between 1 and 8 products');
  }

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

  const currency = args.products[0].currency;

  for (const product of args.products) {
    requireBoundedText(product.temporaryId, 'temporary product ID', 1, 200);
    requireBoundedText(product.name, 'product name', 1, 500);
    requireBoundedText(product.category, 'product category', 1, 200);
    requireBoundedText(product.retailer, 'product retailer', 1, 200);
    requireBoundedText(product.canonicalUrl, 'product listing URL', 1, 4_000);
    requireBoundedText(product.placement, 'product placement', 1, 1_000);
    requireBoundedText(product.purpose, 'product purpose', 1, 1_000);
    requireBoundedText(product.whyItFits, 'product fit', 1, 2_000);

    if (product.dimensions !== undefined) {
      requireBoundedText(product.dimensions, 'product dimensions', 1, 500);
    }

    if (product.imageUrl !== undefined) {
      requireBoundedText(product.imageUrl, 'product image URL', 1, 4_000);
      requirePublicHttpsUrl(product.imageUrl, 'product image URL');
    }

    if (
      !Number.isFinite(product.price) ||
      product.price < 0 ||
      product.currency !== currency ||
      product.availability === 'unavailable' ||
      !Number.isFinite(product.lastVerifiedAt) ||
      product.lastVerifiedAt <= 0
    ) {
      throw new Error('A saved product contains invalid listing data');
    }
  }
}

function requirePublicHttpsUrl(value: string, label: string) {
  let url: URL;

  try {
    url = new URL(value);
  } catch {
    throw new Error(`The ${label} is invalid`);
  }

  if (
    url.protocol !== 'https:' ||
    url.username ||
    url.password ||
    !url.hostname
  ) {
    throw new Error(`The ${label} must be a public HTTPS URL`);
  }
}

function requireBoundedText(
  value: string,
  label: string,
  minimumLength: number,
  maximumLength: number,
) {
  const length = value.trim().length;

  if (length < minimumLength || length > maximumLength) {
    throw new Error(`The ${label} is not within the allowed length`);
  }
}
