import { defineTable } from 'convex/server';
import { v } from 'convex/values';

import { countryValidator, imageMediaTypeValidator } from './shared';

export const designJobStatusValidator = v.union(
  v.literal('queued'),
  v.literal('running'),
  v.literal('completed'),
  v.literal('failed'),
  v.literal('cancelled'),
);

export const designJobStepValidator = v.union(
  v.literal('queued'),
  v.literal('analyzingRoom'),
  v.literal('searchingProducts'),
  v.literal('verifyingProducts'),
  v.literal('planningDesign'),
  v.literal('renderingRoom'),
  v.literal('savingDesign'),
  v.literal('completed'),
  v.literal('failed'),
  v.literal('cancelled'),
);

const confidenceValidator = v.union(
  v.literal('low'),
  v.literal('medium'),
  v.literal('high'),
);

export const roomAnalysisValidator = v.object({
  summary: v.string(),
  roomType: v.literal('dormBedroom'),
  existingItems: v.array(v.string()),
  fixedFeatures: v.array(v.string()),
  itemsToKeep: v.array(v.string()),
  constraints: v.array(v.string()),
  lighting: v.string(),
  estimatedDimensions: v.array(
    v.object({
      area: v.string(),
      measurement: v.string(),
      confidence: confidenceValidator,
    }),
  ),
  styleDirection: v.array(v.string()),
  functionalNeeds: v.array(v.string()),
  suggestedProductCategories: v.array(v.string()),
  overallConfidence: confidenceValidator,
});

export const designProductValidator = v.object({
  id: v.string(),
  category: v.string(),
  name: v.string(),
  retailer: v.string(),
  price: v.number(),
  currency: v.string(),
  url: v.string(),
  imageUrl: v.union(v.string(), v.null()),
  dimensions: v.union(v.string(), v.null()),
  availability: v.union(
    v.literal('inStock'),
    v.literal('limited'),
    v.literal('unknown'),
    v.literal('unavailable'),
  ),
  whyItFits: v.string(),
  lastChecked: v.string(),
});

export const productSearchResultValidator = v.object({
  querySummary: v.string(),
  currency: v.string(),
  products: v.array(designProductValidator),
  estimatedTotal: v.number(),
  sourceUrls: v.array(v.string()),
});

export const productVerificationResultValidator = v.object({
  summary: v.string(),
  currency: v.string(),
  products: v.array(designProductValidator),
  estimatedTotal: v.number(),
  sourceUrls: v.array(v.string()),
});

export const designPlanValidator = v.object({
  concept: v.string(),
  layoutChanges: v.array(v.string()),
  palette: v.array(v.string()),
  productPlacements: v.array(
    v.object({
      productId: v.string(),
      placement: v.string(),
      purpose: v.string(),
    }),
  ),
  preservedElements: v.array(v.string()),
  renderPrompt: v.string(),
});

export const persistedRenderValidator = v.object({
  imageStorageId: v.id('_storage'),
  mediaType: imageMediaTypeValidator,
  alt: v.string(),
  prompt: v.string(),
  productIds: v.array(v.string()),
  warnings: v.array(v.string()),
});

export const designJobs = defineTable({
  userId: v.id('users'),
  designChatId: v.id('designChats'),
  roomImageId: v.id('roomImages'),
  workflowId: v.optional(v.string()),
  status: designJobStatusValidator,
  currentStep: designJobStepValidator,
  progressLabel: v.string(),
  brief: v.string(),
  region: countryValidator,
  budget: v.number(),
  styleName: v.optional(v.string()),
  analysis: v.optional(roomAnalysisValidator),
  productSearch: v.optional(productSearchResultValidator),
  verifiedProducts: v.optional(productVerificationResultValidator),
  plan: v.optional(designPlanValidator),
  render: v.optional(persistedRenderValidator),
  resultDesignId: v.optional(v.id('designs')),
  errorSummary: v.optional(v.string()),
  createdAt: v.number(),
  startedAt: v.optional(v.number()),
  updatedAt: v.number(),
  completedAt: v.optional(v.number()),
})
  .index('by_userId_and_status', ['userId', 'status'])
  .index('by_designChatId_and_createdAt', ['designChatId', 'createdAt']);
