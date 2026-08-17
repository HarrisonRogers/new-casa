import { vWorkflowId } from '@convex-dev/workflow';
import { defineTable } from 'convex/server';
import { v } from 'convex/values';

import { countryValidator, imageMediaTypeValidator } from './shared';

export const designJobStatusValidator = v.union(
  v.literal('queued'),
  v.literal('running'),
  v.literal('completed'),
  v.literal('failed'),
);

export const designJobProgressValidator = v.union(
  v.literal('queued'),
  v.literal('planning'),
  v.literal('rendering'),
  v.literal('saving'),
);

export const designJobProjectMetadataValidator = v.object({
  title: v.string(),
  summary: v.string(),
});

export const designJobRenderedImageValidator = v.object({
  finalImageStorageId: v.id('_storage'),
  finalImageMediaType: imageMediaTypeValidator,
  imageAlt: v.string(),
  prompt: v.string(),
  warnings: v.array(v.string()),
});

export const designJobs = defineTable({
  userId: v.id('users'),
  status: designJobStatusValidator,
  progress: designJobProgressValidator,
  brief: v.string(),
  region: countryValidator,
  budget: v.number(),
  styleName: v.optional(v.string()),
  originalImageStorageId: v.id('_storage'),
  originalImageMediaType: imageMediaTypeValidator,
  workflowId: v.optional(vWorkflowId),
  projectMetadata: v.optional(designJobProjectMetadataValidator),
  renderedImage: v.optional(designJobRenderedImageValidator),
  designId: v.optional(v.id('designs')),
  errorMessage: v.optional(v.string()),
  updatedAt: v.number(),
})
  .index('by_userId_and_status', ['userId', 'status'])
  .index('by_designId', ['designId']);
