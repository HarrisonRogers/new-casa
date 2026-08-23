import type { Infer } from 'convex/values';
import { v } from 'convex/values';

import {
  countryValidator,
  currencyValidator,
  imageMediaTypeValidator,
} from '../../schema/shared';

export const designDetailValidator = v.object({
  _id: v.id('designs'),
  _creationTime: v.number(),
  title: v.string(),
  concept: v.string(),
  summary: v.string(),
  region: countryValidator,
  styleName: v.optional(v.string()),
  originalImageUrl: v.union(v.string(), v.null()),
  imageUrl: v.union(v.string(), v.null()),
  imageMediaType: imageMediaTypeValidator,
  imageAlt: v.string(),
  estimatedTotal: v.number(),
  budget: v.union(v.number(), v.null()),
  currency: currencyValidator,
  warnings: v.array(v.string()),
  updatedAt: v.number(),
});

export type DesignDetail = Infer<typeof designDetailValidator>;
