import type { Infer } from 'convex/values';
import { v } from 'convex/values';

import { designFieldsValidator } from '../../schema/designs';
import { imageMediaTypeValidator } from '../../schema/shared';

export const designDetailValidator = designFieldsValidator
  .omit(
    'userId',
    'public',
    'likes',
    'originalImageId',
    'finalImageStorageId',
    'finalImageMediaType',
    'saveKey',
  )
  .extend({
    _id: v.id('designs'),
    _creationTime: v.number(),
    public: v.boolean(),
    likes: v.number(),
    originalImageUrl: v.union(v.string(), v.null()),
    imageUrl: v.union(v.string(), v.null()),
    imageMediaType: imageMediaTypeValidator,
    budget: v.union(v.number(), v.null()),
  });

export const designListItemValidator = designDetailValidator.omit(
  '_creationTime',
  'summary',
  'region',
  'imageMediaType',
  'budget',
  'warnings',
);

export const showcaseDesignValidator = v.object({
  _id: v.id('designs'),
  _creationTime: v.number(),
  title: v.string(),
  concept: v.string(),
  styleName: v.optional(v.string()),
  imageUrl: v.union(v.string(), v.null()),
  imageAlt: v.string(),
  estimatedTotal: v.number(),
  currency: designFieldsValidator.fields.currency,
  likes: v.number(),
  viewerHasUpvoted: v.boolean(),
});

export type DesignDetail = Infer<typeof designDetailValidator>;
export type DesignListItem = Infer<typeof designListItemValidator>;
export type ShowcaseDesign = Infer<typeof showcaseDesignValidator>;
