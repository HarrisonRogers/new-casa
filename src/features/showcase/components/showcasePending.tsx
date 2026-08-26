import { Skeleton } from '@/components/ui/skeleton';

function ShowcaseCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-5 w-3/5" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
      </div>
    </div>
  );
}

export function ShowcasePending() {
  return (
    <main className="min-h-0 flex-1 overflow-hidden">
      <div className="mx-auto flex w-full max-w-[104rem] flex-col gap-10 px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        <div className="space-y-3">
          <Skeleton className="size-11 rounded-2xl" />
          <Skeleton className="h-3 w-36" />
          <Skeleton className="h-9 w-80 max-w-full" />
          <Skeleton className="h-5 w-[34rem] max-w-full" />
        </div>

        {[0, 1].map((section) => (
          <section key={section} className="space-y-4">
            <div className="space-y-2">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-4 w-72 max-w-full" />
            </div>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2].map((card) => (
                <ShowcaseCardSkeleton key={card} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
