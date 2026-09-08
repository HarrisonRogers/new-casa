import { formatWholeNumber } from '@/lib/formatNumber';
import { AnimatedBudgetInput } from './animatedBudgetInput';

type BudgetQuestionProps = {
  value: number | null;
  onChange: (value: number | null) => void;
};

export function BudgetQuestion({ value, onChange }: BudgetQuestionProps) {
  return (
    <div>
      <div className="mb-7">
        <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          What&apos;s your average room budget?
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Enter one amount in US dollars (USD) you&apos;re usually comfortable
          spending on a room.
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
        <AnimatedBudgetInput
          describedBy="average-room-budget-help"
          id="average-room-budget"
          onChange={onChange}
          value={value}
        />
        <p
          className="mt-3 text-xs leading-5 text-muted-foreground"
          id="average-room-budget-help"
        >
          {value
            ? `Your design target will be around USD $${formatWholeNumber(value)}.`
            : 'Enter what you would usually spend redesigning one room.'}
        </p>
      </div>
    </div>
  );
}
