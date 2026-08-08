import { v } from 'convex/values';

export const countryValidator = v.union(
  v.literal('New Zealand'),
  v.literal('United States'),
  v.literal('England'),
  v.literal('France'),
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
