import { type RefObject } from 'react';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  changeFlexibilityOptions,
  type ChangeFlexibility,
} from '@/features/onboarding/onboardingOptions';

const changeFlexibilitySelectItems = changeFlexibilityOptions.map((option) => ({
  label: option.title,
  value: option.id,
}));

type ChangeFlexibilityFieldProps = {
  error: string | null;
  onChange: (value: ChangeFlexibility | null) => void;
  portalContainerRef: RefObject<HTMLDivElement | null>;
  value: ChangeFlexibility | null;
};

export function ChangeFlexibilityField({
  error,
  onChange,
  portalContainerRef,
  value,
}: ChangeFlexibilityFieldProps) {
  return (
    <div>
      <label
        className="text-sm font-medium text-foreground"
        htmlFor="settings-change-flexibility"
      >
        Change flexibility
      </label>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">
        Controls whether designs can include permanent room changes.
      </p>
      <Select
        items={changeFlexibilitySelectItems}
        onValueChange={onChange}
        value={value}
      >
        <SelectTrigger
          aria-invalid={Boolean(error)}
          className="mt-2 h-10 w-full rounded-lg bg-background px-3 text-sm"
          id="settings-change-flexibility"
        >
          <SelectValue placeholder="Choose how much can change" />
        </SelectTrigger>
        <SelectContent align="start" portalContainer={portalContainerRef}>
          {changeFlexibilityOptions.map((option) => (
            <SelectItem key={option.id} value={option.id}>
              {option.title}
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
