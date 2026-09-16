import { defineTable } from 'convex/server';
import { v } from 'convex/values';

import { customStyleReferenceFields } from './customStyles';
import {
  countryValidator,
  designCategoryValidator,
  currencyValidator,
  imageMediaTypeValidator,
} from './shared';

export const designFieldsValidator = v.object({
  category: v.optional(designCategoryValidator),
  userId: v.id('users'),
  title: v.string(),
  concept: v.string(),
  summary: v.string(),
  region: countryValidator,
  styleName: v.optional(v.string()),
  ...customStyleReferenceFields,
  originalImageId: v.optional(v.id('_storage')),
  finalImageStorageId: v.id('_storage'),
  finalImageMediaType: imageMediaTypeValidator,
  imageAlt: v.string(),
  estimatedTotal: v.optional(v.number()),
  currency: currencyValidator,
  warnings: v.array(v.string()),
  saveKey: v.string(),
  updatedAt: v.number(),
  conversationId: v.optional(v.id('designJobs')),
  rootDesignId: v.optional(v.id('designs')),
  parentDesignId: v.optional(v.id('designs')),
  refinementRequest: v.optional(v.string()),
  versionNumber: v.optional(v.number()),
  refinementCount: v.optional(v.number()),
});

export const designs = defineTable(
  designFieldsValidator.extend({
    sidebarActivityAt: v.optional(v.number()),
    unseenRefinementId: v.optional(v.id('designs')),
  }),
)
  .index('by_userId_and_category', ['userId', 'category'])
  .index('by_userId_and_rootDesignId_and_category', [
    'userId',
    'rootDesignId',
    'category',
  ])
  .index('by_userId_and_updatedAt', ['userId', 'updatedAt'])
  .index('by_userId_and_saveKey', ['userId', 'saveKey'])
  .index('by_userId_and_rootDesignId', ['userId', 'rootDesignId'])
  .index('by_userId_and_rootDesignId_and_sidebarActivityAt', [
    'userId',
    'rootDesignId',
    'sidebarActivityAt',
  ]);
