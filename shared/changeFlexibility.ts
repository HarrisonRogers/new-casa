import { z } from 'zod';
import type { DesignCategory } from './designCategory';

export const changeFlexibilities = [
  'styling-only',
  'renter-friendly',
  'full-freedom',
] as const;
export const changeFlexibilitySchema = z.enum(changeFlexibilities);
export type ChangeFlexibility = z.infer<typeof changeFlexibilitySchema>;

// UI choices and generation prompts use the same allowed scope for each setting.
export const changeFlexibilityPolicies = {
  'styling-only': {
    title: 'Styling only',
    description: {
      interior:
        'Movable furniture, lighting, textiles and decor; no permanent changes.',
      exterior:
        'Movable seating, pots, decor and requested vehicles; no permanent site changes.',
    },
  },
  'renter-friendly': {
    title: 'Renter-friendly',
    description: {
      interior:
        'Reversible furnishings and removable finishes; preserve fixtures, built-ins and room structure.',
      exterior:
        'Reversible outdoor additions, including requested vehicles; preserve permanent surfaces, structures and terrain.',
    },
  },
  'full-freedom': {
    title: 'Full freedom',
    description: {
      interior:
        'Furnishings, paint and surface finishes; preserve built-ins and room structure.',
      exterior:
        'Planting, paving, outdoor furnishings, requested vehicles and exterior finishes; preserve structures, boundaries and terrain.',
    },
  },
} satisfies Record<
  ChangeFlexibility,
  {
    title: string;
    description: Record<DesignCategory, string>;
  }
>;

export function getChangeFlexibilityOptions(category: DesignCategory) {
  return changeFlexibilities.map((id) => ({
    id,
    title: changeFlexibilityPolicies[id].title,
    description: changeFlexibilityPolicies[id].description[category],
  }));
}

export function getChangeFlexibilityInstructions(
  category: DesignCategory,
  flexibility: ChangeFlexibility,
) {
  return `Renovation flexibility: ${flexibility}. Allowed scope: ${changeFlexibilityPolicies[flexibility].description[category]} Stay within this scope even if the request or saved style asks for more.`;
}
