import { countryOptions, type Country } from '../../../shared/countries';

export function formatBudget(region: Country, amount: number) {
  const country = countryOptions.find((option) => option.name === region);

  if (!country) {
    return amount.toLocaleString();
  }

  return new Intl.NumberFormat(country.locale, {
    style: 'currency',
    currency: country.currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
