import { Check } from 'lucide-react';

import {
  Radio,
  RadioGroup,
  RadioIndicator,
} from '@/components/animate-ui/primitives/base/radio';
import {
  changeFlexibilityOptions,
  type ChangeFlexibility,
} from '@/features/onboarding/onboardingOptions';
import { cn } from '@/lib/utils';

type ChangeFlexibilityQuestionProps = {
  value: ChangeFlexibility | null;
  onChange: (value: ChangeFlexibility) => void;
};

export function ChangeFlexibilityQuestion({
  value,
  onChange,
}: ChangeFlexibilityQuestionProps) {
  return (
    <div>
      <div className="mb-7">
        <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          How much can we change?
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          This helps us avoid suggesting permanent updates that don&apos;t fit
          your home or living situation.
        </p>
      </div>

      <RadioGroup
        aria-label="Choose how much you can change"
        className="grid gap-3"
        onValueChange={(nextValue) => onChange(nextValue as ChangeFlexibility)}
        value={value ?? ''}
      >
        {changeFlexibilityOptions.map((option) => {
          const isSelected = option.id === value;

          return (
            <Radio
              key={option.id}
              className={cn(
                'flex w-full items-start gap-4 whitespace-normal rounded-xl border bg-card p-4 text-left text-xs font-medium transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50',
                isSelected
                  ? 'border-primary bg-primary/5 shadow-sm'
                  : 'border-border hover:border-primary/45 hover:bg-muted/45',
              )}
              type="button"
              value={option.id}
              whileHover={{ scale: 1.025 }}
              whileTap={{ scale: 0.975 }}
            >
              <span
                className={cn(
                  'mt-0.5 flex size-5 shrink-0 items-center justify-center overflow-hidden rounded-full border',
                  isSelected ? 'border-primary' : 'border-border',
                )}
              >
                <RadioIndicator className="flex size-full items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-3" />
                </RadioIndicator>
              </span>
              <span>
                <span className="block text-sm font-semibold">
                  {option.title}
                </span>
                <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                  {option.description}
                </span>
              </span>
            </Radio>
          );
        })}
      </RadioGroup>
    </div>
  );
}
