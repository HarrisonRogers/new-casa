import { defineTable } from 'convex/server';
import { v } from 'convex/values';

export const flythroughCameraPathValidator = v.union(
  v.literal('glideForward'),
  v.literal('revealLeft'),
  v.literal('revealRight'),
);

export const flythroughStatusValidator = v.union(
  v.literal('running'),
  v.literal('completed'),
  v.literal('failed'),
);

export const flythroughVideoMediaTypeValidator = v.union(
  v.literal('video/mp4'),
  v.literal('video/webm'),
  v.literal('video/quicktime'),
);

export const roomFlythroughs = defineTable({
  userId: v.id('users'),
  designId: v.id('designs'),
  status: flythroughStatusValidator,
  cameraPath: flythroughCameraPathValidator,
  duration: v.number(),
  resolution: v.literal('720p'),
  gatewayModel: v.optional(v.string()),
  gatewayOperationJson: v.optional(v.string()),
  gatewayGenerationFailed: v.optional(v.boolean()),
  savingRetryStartedAt: v.optional(v.number()),
  scheduledFunctionId: v.optional(v.id('_scheduled_functions')),
  videoStorageId: v.optional(v.id('_storage')),
  videoMediaType: v.optional(flythroughVideoMediaTypeValidator),
  errorMessage: v.optional(v.string()),
  updatedAt: v.number(),
})
  .index('by_userId_and_updatedAt', ['userId', 'updatedAt'])
  .index('by_userId_and_status', ['userId', 'status'])
  .index('by_designId', ['designId'])
  .index('by_designId_and_status', ['designId', 'status']);
