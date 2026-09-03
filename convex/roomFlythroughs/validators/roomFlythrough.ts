import type { Infer } from 'convex/values';
import { v } from 'convex/values';

import {
  flythroughCameraPathValidator,
  flythroughStatusValidator,
  flythroughVideoMediaTypeValidator,
} from '../../schema/roomFlythroughs';

export const roomFlythroughListItemValidator = v.object({
  _id: v.id('roomFlythroughs'),
  _creationTime: v.number(),
  designId: v.id('designs'),
  status: flythroughStatusValidator,
  cameraPath: flythroughCameraPathValidator,
  duration: v.number(),
  resolution: v.literal('720p'),
  videoUrl: v.union(v.string(), v.null()),
  videoMediaType: v.union(flythroughVideoMediaTypeValidator, v.null()),
  errorMessage: v.union(v.string(), v.null()),
  updatedAt: v.number(),
});

export type RoomFlythroughListItem = Infer<
  typeof roomFlythroughListItemValidator
>;
