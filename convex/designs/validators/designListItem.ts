import { v, type Infer } from 'convex/values';

import { currencyValidator } from '../../schema/shared';

export const designListItemValidator = v.object({
  _id: v.id('designs'),
  title: v.string(),
  concept: v.string(),
  styleName: v.optional(v.string()),
  originalImageUrl: v.union(v.string(), v.null()),
  imageUrl: v.union(v.string(), v.null()),
  imageAlt: v.string(),
  estimatedTotal: v.number(),
  currency: currencyValidator,
  productCount: v.number(),
  updatedAt: v.number(),
});

export type DesignListItem = Infer<typeof designListItemValidator>;
