import { Images, SearchX, WandSparkles } from 'lucide-react';
import type { DesignListItem } from '../../../../convex/designs/validators/design';
import type { CurrentUserFlythroughs } from '../../../../convex/roomFlythroughs/validators/roomFlythrough';
import { Button } from '@/components/ui/button';
import { ButtonLink } from '@/components/ui/link';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { designsPageSize } from '../myDesignsTypes';
import { DesignCard } from './designCard';
import { DesignCardSkeleton } from './designCardSkeleton';

interface DesignsResultsProps {
  designs: DesignListItem[];
  flythroughs: CurrentUserFlythroughs;
  isPending: boolean;
  isError: boolean;
  isRetrying: boolean;
  isEmptyLibrary: boolean;
  onRetry: () => void;
}

export function DesignsResults({
  designs,
  flythroughs,
  isPending,
  isError,
  isRetrying,
  isEmptyLibrary,
  onRetry,
}: DesignsResultsProps) {
  if (isPending) {
    return (
      <section
        aria-label="Loading saved designs"
        aria-busy="true"
        className="grid grid-cols-1 gap-5"
      >
        <span className="sr-only" role="status">
          Loading designs
        </span>
        {Array.from({ length: designsPageSize }, (_, index) => (
          <DesignCardSkeleton key={index} />
        ))}
      </section>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-border bg-card p-6"
      >
        <p className="mb-3 text-sm">
          We could not load these designs. Try again or choose another category.
        </p>
        <Button
          type="button"
          variant="outline"
          disabled={isRetrying}
          onClick={onRetry}
        >
          {isRetrying ? 'Retrying…' : 'Try again'}
        </Button>
      </div>
    );
  }

  if (!designs.length) {
    return (
      <Empty className="min-h-80 rounded-2xl border border-border bg-card">
        <EmptyHeader>
          <EmptyMedia variant="icon" className="size-11 rounded-xl">
            {isEmptyLibrary ? <Images /> : <SearchX />}
          </EmptyMedia>
          <EmptyTitle>
            {isEmptyLibrary
              ? 'Your first space starts here'
              : 'No matching designs'}
          </EmptyTitle>
          <EmptyDescription>
            {isEmptyLibrary
              ? 'Create a space design from a photo and a short brief, and the generated image will appear here.'
              : 'Try another category, title, style, or design description.'}
          </EmptyDescription>
        </EmptyHeader>
        {isEmptyLibrary && (
          <ButtonLink to="/dashboard/new-design" className="rounded-full">
            <WandSparkles /> Create a design
          </ButtonLink>
        )}
      </Empty>
    );
  }

  return (
    <section aria-label="Saved designs" className="grid grid-cols-1 gap-5">
      {designs.map((design) => (
        <DesignCard
          key={design._id}
          design={design}
          flythrough={flythroughs.previews.find(
            (preview) => preview.designId === design._id,
          )}
        />
      ))}
    </section>
  );
}
