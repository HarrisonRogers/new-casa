import {
  designCategoryLabels,
  getDesignCategory,
} from '../../../../shared/designCategory';
import { Link } from '@tanstack/react-router';
import { ArrowRight, Film, ImageOff } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

import type { DesignListItem } from '../../../../convex/designs/validators/design';
import type { DesignFlythroughPreview } from '../../../../convex/roomFlythroughs/validators/roomFlythrough';
import { formatDate, formatIsoDateTime } from '@/lib/formatDate';
import { formatRegionalCurrency } from '@/lib/formatNumber';
import { DesignActionsMenu } from './designActionsMenu';
import { designDestination } from '../designDestination';

type DesignCardProps = {
  design: DesignListItem;
  flythrough?: DesignFlythroughPreview;
};

export function DesignCard({ design, flythrough }: DesignCardProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.article
      className="relative isolate"
      whileHover={
        shouldReduceMotion
          ? undefined
          : {
              scale: 1.01,
              y: -4,
            }
      }
      whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
      transition={{ type: 'spring', stiffness: 350, damping: 24 }}
    >
      <Link
        className="group block overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-[border-color,box-shadow] duration-300 ease-out hover:border-primary/35 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transition-none md:grid md:grid-cols-[minmax(15rem,22rem)_1fr]"
        {...designDestination(design)}
        preload="intent"
      >
        <div className="relative aspect-2/1 overflow-hidden bg-muted md:aspect-auto md:min-h-52">
          {design.imageUrl ? (
            <img
              src={design.imageUrl}
              loading="lazy"
              decoding="async"
              alt={design.imageAlt}
              className="size-full object-cover"
            />
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground">
              <ImageOff className="size-6" />
              <span className="text-xs">Image unavailable</span>
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-4 p-4 sm:p-5">
          <div className="min-w-0 md:pr-40">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="truncate font-heading text-lg font-semibold text-card-foreground">
                  {design.title}
                </h2>
                <p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-primary-text">
                  {designCategoryLabels[getDesignCategory(design.category)]} ·{' '}
                  {design.styleName ?? 'Personal design'}
                  {design.versionNumber
                    ? ` · Version ${design.versionNumber}`
                    : ''}
                </p>
              </div>
            </div>

            <p className="mt-3 line-clamp-2 min-h-12 text-sm leading-6 text-muted-foreground md:line-clamp-none md:min-h-0">
              {design.concept}
            </p>
            {flythrough?.lastCompleted?.videoUrl ? (
              <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-primary-text">
                <Film aria-hidden="true" className="size-3.5 shrink-0" />
                Flythrough video attached
              </p>
            ) : null}
          </div>

          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4 text-xs text-muted-foreground">
            <div className="space-y-1">
              <time
                className="block"
                dateTime={formatIsoDateTime(design.updatedAt)}
              >
                Updated {formatDate(design.updatedAt)}
              </time>
              {design.estimatedTotal !== undefined &&
              design.estimatedTotal > 0 ? (
                <span className="block font-medium text-card-foreground">
                  Est.{' '}
                  {formatRegionalCurrency(
                    design.estimatedTotal,
                    design.currency,
                    { maximumFractionDigits: 0 },
                  )}
                </span>
              ) : null}
            </div>
            <span className="inline-flex items-center gap-1 font-medium text-primary-text">
              View design
              <ArrowRight className="size-3.5 transition-transform duration-300 ease-out group-hover:translate-x-1 motion-reduce:transform-none motion-reduce:transition-none" />
            </span>
          </div>
        </div>
      </Link>

      <DesignActionsMenu
        className="absolute top-3 right-3 z-20"
        designId={design._id}
        designTitle={design.title}
        imageUrl={design.imageUrl}
      />
    </motion.article>
  );
}
