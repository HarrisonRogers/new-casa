import { v, type Infer } from 'convex/values';

import {
  countryValidator,
  currencyValidator,
  imageMediaTypeValidator,
  productAvailabilityValidator,
} from '../../schema/shared';

export const saveDesignProductValidator = v.object({
  temporaryId: v.string(),
  category: v.string(),
  name: v.string(),
  retailer: v.string(),
  price: v.number(),
  currency: currencyValidator,
  canonicalUrl: v.string(),
  imageUrl: v.optional(v.string()),
  dimensions: v.optional(v.string()),
  availability: productAvailabilityValidator,
  lastVerifiedAt: v.number(),
  placement: v.string(),
  purpose: v.string(),
  whyItFits: v.string(),
});

export const saveDesignResultArgsValidator = v.object({
  designChatId: v.optional(v.id('designChats')),
  designJobId: v.optional(v.id('designJobs')),
  title: v.string(),
  concept: v.string(),
  summary: v.string(),
  region: countryValidator,
  styleName: v.optional(v.string()),
  finalImageStorageId: v.id('_storage'),
  finalImageMediaType: imageMediaTypeValidator,
  imageAlt: v.string(),
  products: v.array(saveDesignProductValidator),
  warnings: v.array(v.string()),
  saveKey: v.string(),
});

export type SaveDesignProduct = Infer<typeof saveDesignProductValidator>;
export type SaveDesignResultArgs = Infer<typeof saveDesignResultArgsValidator>;
