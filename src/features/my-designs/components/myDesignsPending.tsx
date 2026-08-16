import { Skeleton } from '@/components/ui/skeleton';
import { designsPageSize } from '../myDesignsTypes';
import { DesignCardSkeleton } from './designCardSkeleton';
import { MyDesignsHeader } from './myDesignsHeader';

export function MyDesignsPending() {
  return (
    <main className="min-h-0 flex-1 overflow-y-auto" aria-busy="true">
      <div className="mx-auto flex w-full max-w-[104rem] flex-col gap-7 px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        <MyDesignsHeader />

        <div
          className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
          aria-hidden="true"
        >
          <Skeleton className="h-10 w-full rounded-xl lg:max-w-md" />
          <div className="flex items-center justify-end gap-2">
            <Skeleton className="mr-auto h-3 w-14 lg:mr-1" />
            <Skeleton className="h-10 w-40 rounded-xl" />
            <Skeleton className="h-10 w-18 rounded-xl" />
          </div>
        </div>

        <section
          aria-label="Loading saved designs"
          className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
        >
          {Array.from({ length: designsPageSize }, (_, index) => (
            <DesignCardSkeleton key={index} />
          ))}
        </section>

        <span className="sr-only" role="status">
          Loading designs
        </span>
      </div>
    </main>
  );
}
