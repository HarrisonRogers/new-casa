import { defineTable } from 'convex/server';
import { v } from 'convex/values';

import {
  countryValidator,
  currencyValidator,
  imageMediaTypeValidator,
  productAvailabilityValidator,
} from './shared';

export const designProductSnapshotValidator = v.object({
  productId: v.id('products'),
  name: v.string(),
  category: v.string(),
  retailer: v.string(),
  price: v.number(),
  currency: currencyValidator,
  availability: productAvailabilityValidator,
  canonicalUrl: v.string(),
  imageUrl: v.optional(v.string()),
  dimensions: v.optional(v.string()),
  lastVerifiedAt: v.number(),
  placement: v.string(),
  purpose: v.string(),
  whyItFits: v.string(),
});

export const designs = defineTable({
  userId: v.id('users'),
  title: v.string(),
  concept: v.string(),
  summary: v.string(),
  region: countryValidator,
  styleName: v.optional(v.string()),
  originalImageId: v.optional(v.id('_storage')),
  finalImageStorageId: v.id('_storage'),
  finalImageMediaType: imageMediaTypeValidator,
  imageAlt: v.string(),
  estimatedTotal: v.number(),
  currency: currencyValidator,
  productIds: v.array(v.id('products')),
  productSnapshots: v.array(designProductSnapshotValidator),
  warnings: v.array(v.string()),
  saveKey: v.string(),
  updatedAt: v.number(),
})
  .index('by_userId_and_updatedAt', ['userId', 'updatedAt'])
  .index('by_userId_and_saveKey', ['userId', 'saveKey']);
