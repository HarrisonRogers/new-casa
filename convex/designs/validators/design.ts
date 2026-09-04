import type { Infer } from 'convex/values';
import { v } from 'convex/values';

import { designFieldsValidator } from '../../schema/designs';
import { imageMediaTypeValidator } from '../../schema/shared';
import { roomFlythroughListItemValidator } from '../../roomFlythroughs/validators/roomFlythrough';

export const designDetailValidator = designFieldsValidator
  .omit(
    'userId',
    'originalImageId',
    'finalImageStorageId',
    'finalImageMediaType',
    'saveKey',
  )
  .extend({
    _id: v.id('designs'),
    _creationTime: v.number(),
    originalImageUrl: v.union(v.string(), v.null()),
    imageUrl: v.union(v.string(), v.null()),
    imageMediaType: imageMediaTypeValidator,
    budget: v.union(v.number(), v.null()),
    savedFlythrough: v.union(roomFlythroughListItemValidator, v.null()),
  });

export const designListItemValidator = designDetailValidator.omit(
  '_creationTime',
  'summary',
  'region',
  'imageMediaType',
  'budget',
  'warnings',
  'savedFlythrough',
);

export type DesignDetail = Infer<typeof designDetailValidator>;
export type DesignListItem = Infer<typeof designListItemValidator>;
