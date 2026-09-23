import { House, Trees } from 'lucide-react';
import type { DesignCategory } from '../../../../shared/designCategory';
import {
  designCategories,
  designCategoryLabels,
} from '../../../../shared/designCategory';
import { cn } from '@/lib/utils';

export function DesignCategoryStep({
  category,
  onChange,
}: {
  category: DesignCategory;
  onChange: (category: DesignCategory) => void;
}) {
  return (
    <section className="max-w-3xl">
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary-text">
        Confirm your space
      </p>
      <h2 className="font-heading text-2xl font-semibold sm:text-3xl">
        Indoor or outdoor?
      </h2>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        We preselected a category from your photo. Choose the one that fits the
        space you want to redesign.
      </p>
      <fieldset className="mt-6 grid gap-4 sm:grid-cols-2">
        <legend className="sr-only">Design category</legend>
        {designCategories.map((value) => {
          const Icon = value === 'interior' ? House : Trees;
          return (
            <label
              key={value}
              className={cn(
                'flex cursor-pointer items-start gap-3 rounded-2xl border bg-card p-5 has-focus-visible:ring-2 has-focus-visible:ring-ring',
                category === value && 'border-primary bg-primary/5',
              )}
            >
              <input
                className="mt-1 accent-primary"
                type="radio"
                name="design-category"
                value={value}
                checked={category === value}
                onChange={() => onChange(value)}
              />
              <span>
                <Icon aria-hidden className="mb-3 size-6 text-primary-text" />
                <span className="block font-semibold">
                  {designCategoryLabels[value]}
                </span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  {value === 'interior'
                    ? 'Rooms, furnishings, lighting and interior finishes.'
                    : 'Gardens, paving, roads, exterior finishes, outdoor furniture and cars.'}
                </span>
              </span>
            </label>
          );
        })}
      </fieldset>
    </section>
  );
}
