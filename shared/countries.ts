export const countryOptions = [
  {
    name: 'New Zealand',
    code: 'NZ',
    locale: 'en-NZ',
    currency: 'NZD',
  },
  {
    name: 'United States',
    code: 'US',
    locale: 'en-US',
    currency: 'USD',
  },
  {
    name: 'England',
    code: 'GB',
    locale: 'en-GB',
    currency: 'GBP',
  },
  {
    name: 'France',
    code: 'FR',
    locale: 'fr-FR',
    currency: 'EUR',
  },
] as const;

export type Country = (typeof countryOptions)[number]['name'];

export const supportedCountries = countryOptions.map(
  (option) => option.name,
) as [Country, ...Country[]];

export const defaultCountry = countryOptions[0].name;
