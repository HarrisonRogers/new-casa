import { usePaginatedQuery } from 'convex/react';
import { Check, History, ImageOff, LoaderCircle } from 'lucide-react';
import { api } from '../../../../convex/_generated/api';
import type { Id } from '../../../../convex/_generated/dataModel';
import type { DesignDetail } from '../../../../convex/designs/validators/design';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function DesignIterationHistory({
  originalDesign,
  selectedDesignId,
  onSelectVersion,
}: {
  originalDesign: DesignDetail;
  selectedDesignId: Id<'designs'>;
  onSelectVersion: (designId: Id<'designs'>) => void;
}) {
  const rootDesignId = originalDesign._id;
  const { results, status, loadMore } = usePaginatedQuery(
    api.designs.queries.listDesignIterations.list,
    { rootDesignId },
    { initialNumItems: 12 },
  );
  const iterations = [
    {
      _id: originalDesign._id,
      versionNumber: 1,
      request: 'Original design',
      imageUrl: originalDesign.imageUrl,
    },
    ...[...results].reverse(),
  ];

  if (iterations.length < 2) return null;

  return (
    <section
      className="min-w-0 rounded-2xl border bg-card p-4 sm:p-5"
      aria-label="Design version history"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <History className="size-4 text-primary" />
          Version history
        </h2>
        <span className="text-xs text-muted-foreground">
          Every iteration is saved
        </span>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-2">
        {iterations.map((iteration) => (
          <button
            key={iteration._id}
            type="button"
            onClick={() => onSelectVersion(iteration._id)}
            aria-pressed={iteration._id === selectedDesignId}
            title={iteration.request}
            className={cn(
              'group w-36 shrink-0 text-left rounded-xl border p-1.5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
              iteration._id === selectedDesignId
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/40',
            )}
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-muted">
              {iteration.imageUrl ? (
                <img
                  src={iteration.imageUrl}
                  alt={`Room design version ${iteration.versionNumber}`}
                  loading="lazy"
                  className="size-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <ImageOff className="size-5 text-muted-foreground" />
                </div>
              )}
              {iteration._id === selectedDesignId && (
                <span className="absolute right-1.5 top-1.5 rounded-full bg-primary p-1 text-primary-foreground">
                  <Check className="size-3" />
                </span>
              )}
            </div>
            <p className="px-1 pt-2 text-xs font-semibold">
              Version {iteration.versionNumber}
              {iteration.versionNumber === 1 ? ' · Original' : ''}
            </p>
            <p className="line-clamp-2 px-1 pb-1 pt-1 text-xs leading-4 text-muted-foreground">
              {iteration.request}
            </p>
          </button>
        ))}
        {status === 'LoadingFirstPage' && (
          <div
            className="flex w-24 items-center justify-center"
            role="status"
            aria-label="Loading versions"
          >
            <LoaderCircle className="size-5 animate-spin text-muted-foreground" />
          </div>
        )}
      </div>
      {(status === 'CanLoadMore' || status === 'LoadingMore') && (
        <Button
          className="mt-3 rounded-full"
          size="sm"
          variant="outline"
          disabled={status === 'LoadingMore'}
          onClick={() => loadMore(12)}
        >
          {status === 'LoadingMore' ? 'Loading…' : 'Load older versions'}
        </Button>
      )}
    </section>
  );
}
