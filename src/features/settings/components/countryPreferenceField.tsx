import type { RefObject } from 'react';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { countryOptions } from '@/features/onboarding/onboardingOptions';
import type { Country } from '@/features/onboarding/onboardingOptions';

const countrySelectItems = countryOptions.map((option) => ({
  label: `${option.name} (${option.currency})`,
  value: option.name,
}));

type CountryPreferenceFieldProps = {
  error: string | null;
  name: string;
  onChange: (value: Country | null) => void;
  portalContainerRef: RefObject<HTMLDivElement | null>;
  value: Country | null;
};

export function CountryPreferenceField({
  error,
  name,
  onChange,
  portalContainerRef,
  value,
}: CountryPreferenceFieldProps) {
  return (
    <div>
      <label
        className="text-sm font-medium text-foreground"
        htmlFor="settings-country"
      >
        Country
      </label>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">
        Used to save designs against the right region and currency.
      </p>
      <Select
        items={countrySelectItems}
        name={name}
        onValueChange={onChange}
        value={value}
      >
        <SelectTrigger
          aria-invalid={Boolean(error)}
          className="mt-2 h-10 w-full rounded-lg bg-background px-3 text-sm"
          id="settings-country"
        >
          <SelectValue placeholder="Choose your country" />
        </SelectTrigger>
        <SelectContent align="start" portalContainer={portalContainerRef}>
          {countryOptions.map((option) => (
            <SelectItem key={option.name} value={option.name}>
              {option.name} ({option.currency})
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error ? (
        <p className="mt-2 text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
