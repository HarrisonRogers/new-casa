import { Check, ImageOff } from 'lucide-react';

import type { DesignListItem } from '../../../../convex/designs/validators/design';
import { cn } from '@/lib/utils';

interface FlythroughDesignPickerProps {
  designs: Array<DesignListItem>;
  selectedDesignId: string;
  onSelect: (designId: string) => void;
}

export function FlythroughDesignPicker({
  designs,
  selectedDesignId,
  onSelect,
}: FlythroughDesignPickerProps) {
  return (
    <section aria-labelledby="flythrough-design-heading">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-text">
            Step 1
          </p>
          <h2
            className="mt-1 font-heading text-xl font-semibold"
            id="flythrough-design-heading"
          >
            Choose a finished design
          </h2>
        </div>
        <p className="hidden text-xs text-muted-foreground sm:block">
          {designs.length} {designs.length === 1 ? 'design' : 'designs'}
        </p>
      </div>

      <div className="mt-4 flex snap-x gap-3 overflow-x-auto pb-2">
        {designs.map((design) => {
          const isSelected = selectedDesignId === design._id;

          return (
            <button
              key={design._id}
              aria-pressed={isSelected}
              className={cn(
                'group relative w-44 shrink-0 snap-start overflow-hidden rounded-2xl border bg-card text-left shadow-sm transition-[border-color,box-shadow,transform] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-52',
                isSelected
                  ? 'border-primary shadow-md ring-1 ring-primary/20'
                  : 'border-border hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-md',
              )}
              onClick={() => onSelect(design._id)}
              type="button"
            >
              <span className="block aspect-3/2 overflow-hidden bg-muted">
                {design.imageUrl ? (
                  <img
                    alt={design.imageAlt}
                    className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                    src={design.imageUrl}
                  />
                ) : (
                  <span className="flex size-full items-center justify-center text-muted-foreground">
                    <ImageOff className="size-5" />
                  </span>
                )}
              </span>
              <span className="flex items-center gap-2 px-3 py-2.5">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold text-card-foreground">
                    {design.title}
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                    {design.styleName ?? 'Personal design'}
                  </span>
                </span>
                <span
                  className={cn(
                    'flex size-6 shrink-0 items-center justify-center rounded-full transition-colors',
                    isSelected
                      ? 'bg-primary text-primary-foreground'
                      : 'border border-border bg-background text-transparent',
                  )}
                >
                  <Check className="size-3.5" />
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
