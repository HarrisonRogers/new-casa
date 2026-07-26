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

export function formatBudget(country: Country, amount: number) {
  const countryOption = countryOptions.find(
    (option) => option.name === country,
  );

  if (!countryOption) {
    return amount.toLocaleString();
  }

  return new Intl.NumberFormat(countryOption.locale, {
    style: 'currency',
    currency: countryOption.currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getCurrencySymbol(country: Country) {
  const countryOption = countryOptions.find(
    (option) => option.name === country,
  );

  if (!countryOption) {
    return '$';
  }

  return (
    new Intl.NumberFormat(countryOption.locale, {
      style: 'currency',
      currency: countryOption.currency,
      currencyDisplay: 'narrowSymbol',
    })
      .formatToParts(0)
      .find((part) => part.type === 'currency')?.value ?? '$'
  );
}
