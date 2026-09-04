import { PageHeading } from '@/features/dashboard/components/pageHeading';

export function MyDesignsHeader() {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <PageHeading eyebrow="Your spaces" title="My designs" />
    </div>
  );
}
