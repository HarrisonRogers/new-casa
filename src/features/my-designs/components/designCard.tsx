import { ImageOff } from 'lucide-react';

import { type DesignListItem } from '../../../../convex/designs/validators/designListItem';
import { cn } from '@/lib/utils';
import { type DesignView } from '../myDesignsTypes';
import { DesignDeleteDialog } from './designDeleteDialog';

type DesignCardProps = {
  design: DesignListItem;
  view: DesignView;
};

const dateFormatter = new Intl.DateTimeFormat('en-NZ', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export function DesignCard({ design, view }: DesignCardProps) {
  return (
    <article
      className={cn(
        'group overflow-hidden rounded-2xl border border-border bg-card shadow-sm',
        view === 'list' && 'grid sm:grid-cols-[minmax(15rem,22rem)_1fr]',
      )}
    >
      <div
        className={cn(
          'relative aspect-2/1 overflow-hidden bg-muted',
          view === 'list' && 'sm:aspect-auto sm:min-h-52',
        )}
      >
        {design.imageUrl ? (
          <img
            src={design.imageUrl}
            alt={design.imageAlt}
            className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <ImageOff className="size-6" />
            <span className="text-xs">Image unavailable</span>
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-4 p-4 sm:p-5">
        <div className="min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="truncate font-heading text-lg font-semibold text-card-foreground">
                {design.title}
              </h2>
              <p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-primary">
                {design.styleName ?? 'Personal design'}
              </p>
            </div>
          </div>

          <p
            className={cn(
              'mt-3 text-sm leading-6 text-muted-foreground',
              view === 'grid' && 'line-clamp-2 min-h-12',
            )}
          >
            {design.concept}
          </p>
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-end gap-3 border-t border-border/70 pt-4 text-xs text-muted-foreground">
          <time dateTime={new Date(design.updatedAt).toISOString()}>
            Updated {dateFormatter.format(design.updatedAt)}
          </time>
          <DesignDeleteDialog
            designId={design._id}
            designTitle={design.title}
          />
        </div>
      </div>
    </article>
  );
}
