import { Spinner } from '@/components/ui/spinner';

export function MyDesignsPending() {
  return (
    <main className="flex min-h-0 flex-1 items-center justify-center">
      <Spinner className="size-6 text-primary" aria-label="Loading designs" />
    </main>
  );
}
