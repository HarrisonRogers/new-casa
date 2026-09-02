export { countryOptions } from '../../../shared/countries';
export type { Country } from '../../../shared/countries';

export const minimumAverageRoomBudget = 100;
export const maximumAverageRoomBudget = 100_000;

export const changeFlexibilityOptions = [
  {
    id: 'styling-only',
    title: 'Styling only',
    description:
      'Furniture, lighting, textiles, and decor—no permanent changes.',
  },
  {
    id: 'renter-friendly',
    title: 'Renter-friendly',
    description: 'Reversible updates such as removable hooks, film, and paint.',
  },
  {
    id: 'full-freedom',
    title: 'Full freedom',
    description: 'Paint, drilling, fixtures, and built-ins are all possible.',
  },
] as const;

export type ChangeFlexibility = (typeof changeFlexibilityOptions)[number]['id'];
