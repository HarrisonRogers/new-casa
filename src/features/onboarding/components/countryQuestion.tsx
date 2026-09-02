import { Check } from 'lucide-react';

import {
  Radio,
  RadioGroup,
  RadioIndicator,
} from '@/components/animate-ui/primitives/base/radio';
import { countryOptions } from '@/features/onboarding/onboardingOptions';
import type { Country } from '@/features/onboarding/onboardingOptions';
import { cn } from '@/lib/utils';

type CountryQuestionProps = {
  value: Country | null;
  onChange: (country: Country) => void;
};

export function CountryQuestion({ value, onChange }: CountryQuestionProps) {
  return (
    <div>
      <div className="mb-7">
        <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Where are you designing from?
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          We&apos;ll use this to price future designs in your local currency.
        </p>
      </div>

      <RadioGroup
        aria-label="Choose your country"
        className="grid gap-3 sm:grid-cols-2"
        onValueChange={(nextValue) => onChange(nextValue as Country)}
        value={value ?? ''}
      >
        {countryOptions.map((country) => {
          const isSelected = country.name === value;

          return (
            <Radio
              key={country.name}
              className={cn(
                'flex min-h-20 w-full items-center gap-4 whitespace-normal rounded-xl border bg-card px-4 py-3 text-left text-xs font-medium transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50',
                isSelected
                  ? 'border-primary bg-primary/5 shadow-sm'
                  : 'border-border hover:border-primary/45 hover:bg-muted/45',
              )}
              type="button"
              value={country.name}
              whileHover={{ scale: 1.025 }}
              whileTap={{ scale: 0.975 }}
            >
              <span
                className={cn(
                  'flex size-10 shrink-0 items-center justify-center rounded-lg border text-xs font-bold tracking-wide',
                  isSelected
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-muted text-muted-foreground',
                )}
              >
                {country.code}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">
                  {country.name}
                </span>
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  {country.currency}
                </span>
              </span>
              <span
                className={cn(
                  'flex size-5 items-center justify-center overflow-hidden rounded-full border',
                  isSelected ? 'border-primary' : 'border-border',
                )}
              >
                <RadioIndicator className="flex size-full items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-3" />
                </RadioIndicator>
              </span>
            </Radio>
          );
        })}
      </RadioGroup>
    </div>
  );
}
