import { z } from 'zod';

import { supportedCountries } from '../../../../shared/countries';
import {
  maximumAverageRoomBudget,
  minimumAverageRoomBudget,
} from '@/features/onboarding/onboardingOptions';

export const designRequestContextSchema = z.object({
  roomImageUrl: z.string().startsWith('data:image/'),
  roomImageMediaType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  brief: z.string().trim().min(1).max(4000),
  region: z.enum(supportedCountries),
  budget: z
    .number()
    .min(minimumAverageRoomBudget)
    .max(maximumAverageRoomBudget),
  styleName: z.string().trim().min(1).max(100).nullable(),
});

export const designProjectMetadataSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .describe(
      'A distinctive 3–7 word project title derived from the design brief, not copied from it.',
    ),
  summary: z
    .string()
    .trim()
    .min(1)
    .max(600)
    .describe(
      'A concise 1–2 sentence summary that paraphrases the intended room transformation.',
    ),
});

export const renderedDesignSchema = z.object({
  ...designProjectMetadataSchema.shape,
  base64: z.string(),
  mediaType: z.string(),
  alt: z.string(),
  prompt: z.string(),
  warnings: z.array(z.string()),
});

export type DesignRequestContext = z.infer<typeof designRequestContextSchema>;
export type DesignProjectMetadata = z.infer<
  typeof designProjectMetadataSchema
>;
export type RenderedDesign = z.infer<typeof renderedDesignSchema>;

export interface CompletedDesignResult {
  render: RenderedDesign;
}
