import { Skeleton } from '@/components/ui/skeleton';

export function CustomStyleSkeleton({ compact }: { compact?: boolean }) {
  const card = (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="grid h-9 grid-cols-3 border-b border-black/5">
        <Skeleton className="h-full rounded-none" />
        <Skeleton className="h-full rounded-none opacity-70" />
        <Skeleton className="h-full rounded-none opacity-40" />
      </div>
      <div className="p-3">
        <div className="flex items-center gap-2.5">
          <Skeleton className="size-7 shrink-0 rounded-lg" />
          <Skeleton className="h-3 w-2/3" />
        </div>
        <div className="mt-2 space-y-1">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-4/5" />
        </div>
      </div>
    </div>
  );

  return compact ? (
    <div aria-hidden="true">{card}</div>
  ) : (
    <div
      aria-hidden="true"
      className="flex flex-col gap-3 rounded-2xl border bg-card p-3"
    >
      {card}
      <div className="flex gap-2">
        <Skeleton className="h-8 w-28" />
        <Skeleton className="h-8 w-16" />
      </div>
    </div>
  );
}
