import { defineTable } from 'convex/server';
import { v } from 'convex/values';

export const sketchViewpointValidator = v.union(
  v.literal('birdsEye'),
  v.literal('interior'),
);

export const sketchRenders = defineTable({
  userId: v.id('users'),
  originalImageStorageId: v.id('_storage'),
  renderedImageStorageId: v.optional(v.id('_storage')),
  viewpoint: sketchViewpointValidator,
  status: v.union(
    v.literal('validating'),
    v.literal('rendering'),
    v.literal('completed'),
    v.literal('rejected'),
    v.literal('failed'),
  ),
  errorMessage: v.optional(v.string()),
  attempt: v.number(),
  updatedAt: v.number(),
})
  .index('by_userId', ['userId'])
  .index('by_userId_and_status', ['userId', 'status']);
