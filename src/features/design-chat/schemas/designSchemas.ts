import { z } from 'zod';

export const confidenceSchema = z.enum(['low', 'medium', 'high']);

export const roomAnalysisSchema = z.object({
  summary: z.string(),
  roomType: z.literal('dormBedroom'),
  existingItems: z.array(z.string()),
  fixedFeatures: z.array(z.string()),
  itemsToKeep: z.array(z.string()),
  constraints: z.array(z.string()),
  lighting: z.string(),
  estimatedDimensions: z.array(
    z.object({
      area: z.string(),
      measurement: z.string(),
      confidence: confidenceSchema,
    }),
  ),
  styleDirection: z.array(z.string()),
  functionalNeeds: z.array(z.string()),
  suggestedProductCategories: z.array(z.string()),
  overallConfidence: confidenceSchema,
});

export const productSchema = z.object({
  id: z.string(),
  category: z.string(),
  name: z.string(),
  retailer: z.string(),
  price: z.number().nonnegative(),
  currency: z.string().regex(/^[A-Z]{3}$/),
  url: z.string().url().startsWith('https://'),
  imageUrl: z.string().url().startsWith('https://').nullable(),
  dimensions: z.string().nullable(),
  availability: z.enum(['inStock', 'limited', 'unknown', 'unavailable']),
  whyItFits: z.string(),
  lastChecked: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const productSearchResultSchema = z.object({
  querySummary: z.string(),
  currency: z.string().regex(/^[A-Z]{3}$/),
  products: z.array(productSchema).max(10),
  sourceUrls: z.array(z.string().url().startsWith('https://')),
});

export const productVerificationResultSchema = z.object({
  summary: z.string(),
  currency: z.string().regex(/^[A-Z]{3}$/),
  products: z.array(productSchema).max(8),
  estimatedTotal: z.number().nonnegative(),
  sourceUrls: z.array(z.string().url().startsWith('https://')),
});

export const designPlanSchema = z.object({
  concept: z.string(),
  layoutChanges: z.array(z.string()),
  palette: z.array(z.string()),
  productPlacements: z.array(
    z.object({
      productId: z.string(),
      placement: z.string(),
      purpose: z.string(),
    }),
  ),
  preservedElements: z.array(z.string()),
  renderPrompt: z.string(),
});

export const designRequestContextSchema = z.object({
  roomImageUrl: z.string().startsWith('data:image/'),
  roomImageMediaType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  brief: z.string().trim().min(1).max(4000),
  region: z.string().trim().min(1).max(100),
  budget: z.number().positive().max(1_000_000),
  styleName: z.string().trim().min(1).max(100).nullable(),
});

export const renderedDesignSchema = z.object({
  base64: z.string(),
  mediaType: z.string(),
  alt: z.string(),
  prompt: z.string(),
  productIds: z.array(z.string()),
  warnings: z.array(z.string()),
});

export type RoomAnalysis = z.infer<typeof roomAnalysisSchema>;
export type Product = z.infer<typeof productSchema>;
export type ProductSearchResult = z.infer<typeof productSearchResultSchema>;
export type ProductVerificationResult = z.infer<
  typeof productVerificationResultSchema
>;
export type DesignPlan = z.infer<typeof designPlanSchema>;
export type DesignRequestContext = z.infer<typeof designRequestContextSchema>;
export type RenderedDesign = z.infer<typeof renderedDesignSchema>;
