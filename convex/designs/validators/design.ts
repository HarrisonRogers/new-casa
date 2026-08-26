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

export type DesignDetail = Infer<typeof designDetailValidator>;
export type DesignListItem = Infer<typeof designListItemValidator>;
