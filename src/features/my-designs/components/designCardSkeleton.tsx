import { Skeleton } from '@/components/ui/skeleton';

export function DesignCardSkeleton() {
  return (
    <article
      aria-hidden="true"
      className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm md:grid md:grid-cols-[minmax(15rem,22rem)_1fr]"
    >
      <Skeleton className="aspect-2/1 w-full rounded-none md:aspect-auto md:min-h-52" />

      <div className="flex flex-col gap-4 p-4 sm:p-5">
        <div>
          <Skeleton className="h-5 w-3/5" />
          <Skeleton className="mt-2 h-3 w-1/3" />

          <div className="mt-4 space-y-2">
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-4/5" />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-border/70 pt-4">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="size-8 rounded-full" />
        </div>
      </div>
    </article>
  );
}
