import type { DesignCategory } from '../../../../shared/designCategory';
import { getChangeFlexibilityOptions } from '../../../../shared/changeFlexibility';
import type {
  ChangeFlexibility,
  Country,
} from '@/features/onboarding/onboardingOptions';
import { WalletCards } from 'lucide-react';

import { AnimatedBudgetInput } from '@/features/onboarding/components/animatedBudgetInput';
import {
  formatBudget,
  getCurrencyCode,
  getCurrencySymbol,
} from '@/lib/formatNumber';

interface DesignDetailsStepProps {
  category: DesignCategory;
  changeFlexibility: ChangeFlexibility;
  onChangeFlexibility: (value: ChangeFlexibility) => void;
  budget: number | null;
  country: Country;
  onBudgetChange: (budget: number | null) => void;
}

export function DesignDetailsStep({
  category,
  changeFlexibility,
  onChangeFlexibility,
  budget,
  country,
  onBudgetChange,
}: DesignDetailsStepProps) {
  return (
    <div>
      <div className="mb-7 max-w-2xl">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary-text">
          Make it achievable
        </p>
        <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Set your space budget
        </h2>
        <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
          We’ll use this amount so the redesigned space looks realistically
          achievable, using suitable materials and a scope that fits your
          budget.
        </p>
      </div>

      <div className="w-full">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary-text">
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
                Set the total target for this space redesign.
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
                ? `We’ll design the space to look achievable around ${formatBudget(country, budget)}.`
                : 'Enter between 100 and 100,000 in your local currency.'}
            </p>
          </div>
        </section>
      </div>

      <fieldset className="mt-5 rounded-2xl border bg-card p-5">
        <legend className="px-1 text-sm font-semibold">
          How much can change?
        </legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {getChangeFlexibilityOptions(category).map((option) => (
            <label
              key={option.id}
              className="flex cursor-pointer items-start gap-2 text-sm"
            >
              <input
                type="radio"
                name="design-flexibility"
                className="mt-1 accent-primary"
                value={option.id}
                checked={changeFlexibility === option.id}
                onChange={() => onChangeFlexibility(option.id)}
              />
              <span>
                <span className="block font-medium">{option.title}</span>
                <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                  {option.description}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="mt-4 text-xs leading-5 text-muted-foreground">
        Your budget and change flexibility will also be saved to your profile.
        Generated designs are visual planning aids; costs are indicative.
      </p>
    </div>
  );
}
