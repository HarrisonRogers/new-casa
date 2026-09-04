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
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(19rem,0.7fr)]">
          <Skeleton className="aspect-video rounded-3xl" />
          <Skeleton className="h-112 rounded-3xl" />
        </div>
        <span className="sr-only" role="status">
          Loading room flythroughs
        </span>
      </div>
    </main>
  );
}
