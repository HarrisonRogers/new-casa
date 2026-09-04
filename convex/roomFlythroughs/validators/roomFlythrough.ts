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
  canRetrySaving: v.boolean(),
  isSavingRetry: v.boolean(),
  updatedAt: v.number(),
});

export type RoomFlythroughListItem = Infer<
  typeof roomFlythroughListItemValidator
>;

export const designFlythroughPreviewValidator = v.object({
  designId: v.id('designs'),
  latestAttempt: v.union(roomFlythroughListItemValidator, v.null()),
  lastCompleted: v.union(roomFlythroughListItemValidator, v.null()),
});

export const currentUserFlythroughsValidator = v.object({
  activeFlythrough: v.union(roomFlythroughListItemValidator, v.null()),
  previews: v.array(designFlythroughPreviewValidator),
});

export type DesignFlythroughPreview = Infer<
  typeof designFlythroughPreviewValidator
>;
export type CurrentUserFlythroughs = Infer<
  typeof currentUserFlythroughsValidator
>;
