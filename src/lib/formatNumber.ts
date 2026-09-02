import { countryOptions } from '../../shared/countries';
import type { Country } from '../../shared/countries';

interface CurrencyFormatOptions {
  currencyDisplay?: Intl.NumberFormatOptions['currencyDisplay'];
  locale?: string;
  maximumFractionDigits?: number;
}

const wholeNumberFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
});

export function formatCurrency(
  amount: number,
  currency: string,
  {
    currencyDisplay = 'symbol',
    locale,
    maximumFractionDigits = 2,
  }: CurrencyFormatOptions = {},
) {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      currencyDisplay,
      maximumFractionDigits,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(maximumFractionDigits)}`;
  }
}

export function formatRegionalCurrency(
  amount: number,
  currency: string,
  options: CurrencyFormatOptions = {},
) {
  const country = countryOptions.find((option) => option.currency === currency);
  const formattedAmount = formatCurrency(amount, currency, {
    currencyDisplay: 'narrowSymbol',
    locale: country?.locale,
    ...options,
  });

  return `${currency} ${formattedAmount}`;
}

export function formatBudget(country: Country, amount: number) {
  const countryOption = countryOptions.find(
    (option) => option.name === country,
  );

  if (!countryOption) {
    return amount.toLocaleString();
  }

  return formatRegionalCurrency(amount, countryOption.currency, {
    maximumFractionDigits: 0,
  });
}

export function getCurrencyCode(country: Country) {
  const countryOption = countryOptions.find(
    (option) => option.name === country,
  );

  return countryOption?.currency ?? '';
}

export function getCurrencySymbol(country: Country) {
  const countryOption = countryOptions.find(
    (option) => option.name === country,
  );

  if (!countryOption) {
    return '';
  }

  return (
    new Intl.NumberFormat(countryOption.locale, {
      style: 'currency',
      currency: countryOption.currency,
      currencyDisplay: 'narrowSymbol',
    })
      .formatToParts(0)
      .find((part) => part.type === 'currency')?.value ?? ''
  );
}

export function formatWholeNumber(amount: number) {
  return wholeNumberFormatter.format(amount);
}

export function parseWholeNumberInput(value: string) {
  const digits = value.replace(/\D/g, '');
  return digits === '' ? null : Number(digits);
}
