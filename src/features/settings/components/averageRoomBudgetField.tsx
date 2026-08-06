import { Input } from '@/components/ui/input';
import {
  formatBudget,
  getCurrencySymbol,
  type Country,
} from '@/features/onboarding/onboardingOptions';

const budgetInputFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
});

type AverageRoomBudgetFieldProps = {
  country: Country | null;
  error: string | null;
  onChange: (value: number | null) => void;
  value: number | null;
};

export function AverageRoomBudgetField({
  country,
  error,
  onChange,
  value,
}: AverageRoomBudgetFieldProps) {
  return (
    <div>
      <label
        className="text-sm font-medium text-foreground"
        htmlFor="settings-average-room-budget"
      >
        Average room budget
      </label>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">
        Your usual target for redesigning one room.
      </p>
      <div className="relative mt-2">
        <span className="pointer-events-none absolute inset-y-0 left-0 flex w-11 items-center justify-center border-r border-input text-sm font-semibold text-muted-foreground">
          {country ? getCurrencySymbol(country) : '$'}
        </span>
        <Input
          aria-invalid={Boolean(error)}
          className="h-10 rounded-lg pl-14 text-sm font-medium md:text-sm"
          id="settings-average-room-budget"
          inputMode="numeric"
          onChange={(event) => {
            const digits = event.currentTarget.value.replace(/\D/g, '');
            onChange(digits === '' ? null : Number(digits));
          }}
          placeholder="1,000"
          type="text"
          value={value === null ? '' : budgetInputFormatter.format(value)}
        />
      </div>
      {error ? (
        <p className="mt-2 text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : country && value ? (
        <p className="mt-2 text-xs text-muted-foreground">
          Design target: {formatBudget(country, value)}
        </p>
      ) : null}
    </div>
  );
}
