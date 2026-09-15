import { defineTable } from 'convex/server';
import { v } from 'convex/values';

import { customStyleReferenceFields } from './customStyles';
import { countryValidator, designCategoryValidator } from './shared';
import { changeFlexibilityValidator } from './users';

export const refinementValidator = v.object({
  sourceDesignId: v.id('designs'),
  rootDesignId: v.id('designs'),
  request: v.string(),
  // Legacy snapshots only; new refinements use the job-level field.
  changeFlexibility: v.optional(changeFlexibilityValidator),
});

export const designJobStatusValidator = v.union(
  v.literal('running'),
  v.literal('completed'),
  v.literal('failed'),
);

export const designJobFailureCodeValidator = v.literal('invalidRoomPhoto');

export const designJobs = defineTable({
  category: v.optional(designCategoryValidator),
  userId: v.id('users'),
  status: designJobStatusValidator,
  changeFlexibility: v.optional(changeFlexibilityValidator),
  brief: v.string(),
  region: countryValidator,
  budget: v.number(),
  styleName: v.optional(v.string()),
  ...customStyleReferenceFields,
  originalImageStorageId: v.id('_storage'),
  designId: v.optional(v.id('designs')),
  failureCode: v.optional(designJobFailureCodeValidator),
  errorMessage: v.optional(v.string()),
  updatedAt: v.number(),
  refinement: v.optional(refinementValidator),
})
  .index('by_userId_and_status', ['userId', 'status'])
  .index('by_userId_and_refinementRootDesignId_and_status', [
    'userId',
    'refinement.rootDesignId',
    'status',
  ])
  .index('by_designId', ['designId'])
  .index('by_userId_and_refinementRootDesignId', [
    'userId',
    'refinement.rootDesignId',
  ]);
