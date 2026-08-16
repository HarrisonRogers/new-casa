import { WandSparkles } from 'lucide-react';

import { ButtonLink } from '@/components/ui/link';

type MyDesignsHeaderProps = {
  showCreateAction?: boolean;
};

export function MyDesignsHeader({
  showCreateAction = true,
}: MyDesignsHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Your spaces
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          My designs
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Revisit the room images generated from your photos and briefs.
        </p>
      </div>

      {showCreateAction ? (
        <ButtonLink to="/dashboard/new-design" className="w-fit rounded-full">
          <WandSparkles />
          Create another design
        </ButtonLink>
      ) : null}
    </div>
  );
}
