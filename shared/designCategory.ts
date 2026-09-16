import { z } from 'zod';

export const designCategories = ['interior', 'exterior'] as const;
export const designCategorySchema = z.enum(designCategories);
export type DesignCategory = z.infer<typeof designCategorySchema>;
export const designCategoryLabels = {
  interior: 'Indoor',
  exterior: 'Outdoor',
} as const;

/** Designs saved before categories were introduced are interiors. */
export function getDesignCategory(category?: DesignCategory): DesignCategory {
  return category ?? 'interior';
}
