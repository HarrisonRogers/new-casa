import { Skeleton } from '@/components/ui/skeleton';

export function DesignDetailsPending() {
  return (
    <main className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-[104rem] flex-col gap-7 px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        <Skeleton className="h-8 w-32 rounded-full" />
        <div className="space-y-3">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-10 w-full max-w-xl" />
          <Skeleton className="h-5 w-full max-w-2xl" />
        </div>
        <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(18rem,0.8fr)]">
          <Skeleton className="aspect-4/3 w-full rounded-2xl md:aspect-2/1" />
          <Skeleton className="min-h-80 w-full rounded-2xl" />
        </div>
      </div>
    </main>
  );
}
