interface CurrencyFormatOptions {
  locale?: string;
  maximumFractionDigits?: number;
}

const wholeNumberFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
});

export function formatCurrency(
  amount: number,
  currency: string,
  { locale, maximumFractionDigits = 2 }: CurrencyFormatOptions = {},
) {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(maximumFractionDigits)}`;
  }
}

export function formatWholeNumber(amount: number) {
  return wholeNumberFormatter.format(amount);
}

export function parseWholeNumberInput(value: string) {
  const digits = value.replace(/\D/g, '');
  return digits === '' ? null : Number(digits);
}
