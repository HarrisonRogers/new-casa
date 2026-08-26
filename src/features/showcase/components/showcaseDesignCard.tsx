import { useState } from 'react';
import { useMutation } from 'convex/react';
import { Heart, ImageOff, LoaderCircle } from 'lucide-react';

import { api } from '../../../../convex/_generated/api';
import type { ShowcaseDesign } from '../../../../convex/designs/validators/design';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { formatDate, formatIsoDateTime } from '@/lib/formatDate';
import { formatCurrency } from '@/lib/formatNumber';
import { cn } from '@/lib/utils';

type ShowcaseDesignCardProps = {
  design: ShowcaseDesign;
};

export function ShowcaseDesignCard({ design }: ShowcaseDesignCardProps) {
  const toggleVote = useMutation(
    api.designVotes.mutations.toggleDesignVote.toggle,
  );
  const [isUpdatingVote, setIsUpdatingVote] = useState(false);

  async function handleVote() {
    setIsUpdatingVote(true);

    try {
      await toggleVote({ designId: design._id });
    } catch {
      toast.add({
        id: `showcase-vote-error-${design._id}`,
        title: 'Upvote was not changed',
        description: 'Please try again.',
        type: 'error',
      });
    } finally {
      setIsUpdatingVote(false);
    }
  }

  return (
    <article className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-md motion-reduce:transform-none motion-reduce:transition-none">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {design.imageUrl ? (
          <img
            src={design.imageUrl}
            alt={design.imageAlt}
            className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transform-none motion-reduce:transition-none"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <ImageOff className="size-6" />
            <span className="text-xs">Image unavailable</span>
          </div>
        )}

        <Button
          type="button"
          variant="outline"
          className={cn(
            'absolute right-3 bottom-3 h-9 rounded-full border-white/50 bg-background/90 px-3 shadow-md backdrop-blur-sm hover:bg-background',
            design.viewerHasUpvoted &&
              'border-primary/40 bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground',
          )}
          aria-label={`${design.viewerHasUpvoted ? 'Remove upvote from' : 'Upvote'} ${design.title}`}
          aria-pressed={design.viewerHasUpvoted}
          disabled={isUpdatingVote}
          onClick={() => void handleVote()}
        >
          {isUpdatingVote ? (
            <LoaderCircle className="animate-spin" />
          ) : (
            <Heart className={cn(design.viewerHasUpvoted && 'fill-current')} />
          )}
          <span>{design.likes}</span>
        </Button>
      </div>

      <div className="flex min-h-52 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              {design.styleName ?? 'Community design'}
            </p>
            <h3 className="mt-1 truncate font-heading text-lg font-semibold text-card-foreground">
              {design.title}
            </h3>
          </div>

          {design.estimatedTotal > 0 ? (
            <span className="shrink-0 text-sm font-semibold text-card-foreground">
              {formatCurrency(design.estimatedTotal, design.currency, {
                maximumFractionDigits: 0,
              })}
            </span>
          ) : null}
        </div>

        <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">
          {design.concept}
        </p>

        <time
          className="mt-auto border-t border-border/70 pt-4 text-xs text-muted-foreground"
          dateTime={formatIsoDateTime(design._creationTime)}
        >
          Shared {formatDate(design._creationTime)}
        </time>
      </div>
    </article>
  );
}
