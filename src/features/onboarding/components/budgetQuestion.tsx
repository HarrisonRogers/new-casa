import { Input } from '@/components/ui/input';
import {
  formatBudget,
  getCurrencySymbol,
  type Country,
} from '@/features/onboarding/onboardingOptions';

type BudgetQuestionProps = {
  country: Country;
  value: number | null;
  onChange: (value: number | null) => void;
};

const budgetInputFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
});

export function BudgetQuestion({
  country,
  value,
  onChange,
}: BudgetQuestionProps) {
  return (
    <div>
      <div className="mb-7">
        <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          What&apos;s your average room budget?
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Enter one amount you&apos;re usually comfortable spending. We&apos;ll
          use it as the target for realistic product recommendations.
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
        <label
          className="text-xs font-medium text-muted-foreground"
          htmlFor="average-room-budget"
        >
          Average budget
        </label>
        <div className="relative mt-2">
          <span className="pointer-events-none absolute inset-y-2 left-0 flex min-w-12 items-center justify-center border-r border-border px-3 text-sm font-semibold text-muted-foreground">
            {getCurrencySymbol(country)}
          </span>
          <Input
            aria-describedby="average-room-budget-help"
            className="h-12 rounded-xl pl-16 text-base font-semibold md:text-base"
            id="average-room-budget"
            inputMode="numeric"
            onChange={(event) => {
              const digits = event.currentTarget.value.replace(/\D/g, '');
              const parsedValue = Number(digits);

              onChange(digits === '' ? null : parsedValue);
            }}
            placeholder="1,000"
            type="text"
            value={value === null ? '' : budgetInputFormatter.format(value)}
          />
        </div>
        <p
          className="mt-3 text-xs leading-5 text-muted-foreground"
          id="average-room-budget-help"
        >
          {value
            ? `Your design target will be around ${formatBudget(country, value)}.`
            : 'Enter what you would usually spend redesigning one room.'}
        </p>
      </div>
    </div>
  );
}
