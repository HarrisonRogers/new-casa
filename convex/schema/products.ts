import { defineTable } from 'convex/server';
import { v } from 'convex/values';

import {
  countryValidator,
  currencyValidator,
  productAvailabilityValidator,
} from './shared';

export const products = defineTable({
  identityKey: v.string(),
  retailer: v.string(),
  retailerProductId: v.optional(v.string()),
  name: v.string(),
  category: v.string(),
  region: countryValidator,
  canonicalUrl: v.string(),
  imageUrl: v.optional(v.string()),
  dimensions: v.optional(v.string()),
  price: v.number(),
  currency: currencyValidator,
  availability: productAvailabilityValidator,
  active: v.boolean(),
  lastVerifiedAt: v.number(),
  updatedAt: v.number(),
})
  .index('by_identityKey', ['identityKey'])
  .index('by_retailer_and_retailerProductId', ['retailer', 'retailerProductId'])
  .index('by_region_and_category', ['region', 'category']);
