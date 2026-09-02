import { WalletCards } from 'lucide-react';

import { Input } from '@/components/ui/input';
import type { Country } from '@/features/onboarding/onboardingOptions';
import {
  formatBudget,
  formatWholeNumber,
  getCurrencyCode,
  getCurrencySymbol,
  parseWholeNumberInput,
} from '@/lib/formatNumber';

interface DesignDetailsStepProps {
  budget: number | null;
  country: Country;
  onBudgetChange: (budget: number | null) => void;
}

export function DesignDetailsStep({
  budget,
  country,
  onBudgetChange,
}: DesignDetailsStepProps) {
  return (
    <div>
      <div className="mb-7 max-w-2xl">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Make it achievable
        </p>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Set your room budget
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
          We’ll use this amount so the redesigned room looks realistically
          achievable — furniture quality, materials, and how fully the space is
          furnished.
        </p>
      </div>

      <div className="max-w-xl">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <WalletCards />
            </span>
            <div>
              <h2 className="text-sm font-semibold">What is your budget?</h2>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Set the total target for this room redesign.
              </p>
            </div>
          </div>

          <label
            className="text-xs font-medium text-muted-foreground"
            htmlFor="design-budget"
          >
            Total room budget ({getCurrencyCode(country)})
          </label>
          <div className="relative mt-2">
            <span className="pointer-events-none absolute inset-y-0 left-0 flex w-14 items-center justify-center border-r border-border text-sm font-semibold text-muted-foreground">
              {getCurrencySymbol(country)}
            </span>
            <Input
              id="design-budget"
              className="h-14 rounded-xl pl-18 text-lg font-semibold md:text-lg"
              inputMode="numeric"
              onChange={(event) =>
                onBudgetChange(parseWholeNumberInput(event.currentTarget.value))
              }
              placeholder="1,200"
              type="text"
              value={budget === null ? '' : formatWholeNumber(budget)}
            />
          </div>
          <div className="mt-4 rounded-xl bg-muted/60 p-3">
            <p className="text-xs leading-5 text-muted-foreground">
              {budget
                ? `We’ll design the room to look achievable around ${formatBudget(country, budget)}.`
                : 'Enter between 100 and 100,000 in your local currency.'}
            </p>
          </div>
        </section>
      </div>

      <p className="mt-4 text-xs leading-5 text-muted-foreground">
        Any changes here will also update the average room budget saved to your
        profile.
      </p>
    </div>
  );
}
