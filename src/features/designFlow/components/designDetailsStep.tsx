import { WalletCards } from 'lucide-react';

import { AnimatedBudgetInput } from '@/features/onboarding/components/animatedBudgetInput';
import type { Country } from '@/features/onboarding/onboardingOptions';
import {
  formatBudget,
  getCurrencyCode,
  getCurrencySymbol,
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
        <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Set your room budget
        </h2>
        <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
          We’ll use this amount so the redesigned room looks realistically
          achievable — furniture quality, materials, and how fully the space is
          furnished.
        </p>
      </div>

      <div className="w-full">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <WalletCards />
            </span>
            <div>
              <h3 className="text-sm font-semibold">
                What is your budget?{' '}
                <span className="text-xs text-muted-foreground">
                  ({getCurrencyCode(country)})
                </span>
              </h3>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Set the total target for this room redesign.
              </p>
            </div>
          </div>
          <AnimatedBudgetInput
            currencyCode={getCurrencyCode(country)}
            currencySymbol={getCurrencySymbol(country)}
            describedBy="design-budget-help"
            id="design-budget"
            onChange={onBudgetChange}
            value={budget}
          />
          <div className="mt-4 rounded-xl bg-muted/60 p-3">
            <p
              className="text-xs leading-5 text-muted-foreground"
              id="design-budget-help"
            >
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
