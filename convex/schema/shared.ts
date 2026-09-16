import { v } from 'convex/values';
import { supportedCountries } from '../../shared/countries';

import { designCategories } from '../../shared/designCategory';

export const designCategoryValidator = v.union(
  ...designCategories.map((category) => v.literal(category)),
);

export const countryValidator = v.union(
  ...supportedCountries.map((country) => v.literal(country)),
);

export const currencyValidator = v.union(
  v.literal('NZD'),
  v.literal('USD'),
  v.literal('GBP'),
  v.literal('EUR'),
);

export const imageMediaTypeValidator = v.union(
  v.literal('image/jpeg'),
  v.literal('image/png'),
  v.literal('image/webp'),
);
