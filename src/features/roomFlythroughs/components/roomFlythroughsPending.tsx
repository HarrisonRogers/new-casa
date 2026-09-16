import { Skeleton } from '@/components/ui/skeleton';
import { RoomFlythroughsHeader } from './roomFlythroughsHeader';

export function RoomFlythroughsPending() {
  return (
    <main aria-busy="true" className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-[104rem] flex-col gap-8 px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        <RoomFlythroughsHeader />
        <div className="space-y-4">
          <Skeleton className="h-7 w-56" />
          <div className="flex gap-3 overflow-hidden">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton
                key={index}
                className="aspect-3/2 min-w-44 rounded-2xl sm:min-w-52"
              />
            ))}
          </div>
        </div>
        <div className="w-full max-w-5xl space-y-4">
          <Skeleton className="h-7 w-64" />
          <Skeleton className="h-9 w-full rounded-lg sm:w-96" />
          <Skeleton className="aspect-video rounded-3xl" />
          <Skeleton className="h-11 w-full rounded-full sm:ml-auto sm:w-44" />
        </div>
        <span className="sr-only" role="status">
          Loading space flythroughs
        </span>
      </div>
    </main>
  );
}
