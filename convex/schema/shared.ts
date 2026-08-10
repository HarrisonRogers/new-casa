import { v } from 'convex/values';

import { supportedCountries } from '../../shared/countries';

export const countryValidator = v.union(
  ...supportedCountries.map((country) => v.literal(country)),
);

export const currencyValidator = v.union(
  v.literal('NZD'),
  v.literal('USD'),
  v.literal('GBP'),
  v.literal('EUR'),
);

export const productAvailabilityValidator = v.union(
  v.literal('inStock'),
  v.literal('limited'),
  v.literal('unknown'),
  v.literal('unavailable'),
);

export const imageMediaTypeValidator = v.union(
  v.literal('image/jpeg'),
  v.literal('image/png'),
  v.literal('image/webp'),
);
