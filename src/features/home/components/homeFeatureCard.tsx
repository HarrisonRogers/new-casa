import { ArrowRight, Video } from 'lucide-react';

import type { HomeFeature } from '@/features/home/homeFeatures';
import { cn } from '@/lib/utils';

export function HomeFeatureCard({ feature }: { feature: HomeFeature }) {
  const isComparison = feature.preview === 'comparison';

  return (
    <article
      className="overflow-hidden rounded-3xl border border-brand-foreground/10 bg-brand-surface"
      aria-labelledby={`${feature.id}-title`}
    >
      <div
        className={cn(
          'relative aspect-video overflow-hidden md:aspect-4/2',
          isComparison && 'grid grid-cols-2 gap-px bg-brand-foreground/20',
        )}
      >
        {feature.images.map((image) => (
          <div
            key={image.label}
            className="relative h-full min-w-0 overflow-hidden"
          >
            <img
              src={image.src}
              alt={image.alt}
              width={960}
              height={720}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-linear-to-t from-brand-surface/70 via-transparent to-transparent" />
            <span className="absolute right-3 bottom-4 left-3 text-center text-xs font-medium text-brand-foreground sm:text-sm">
              {image.label}
            </span>
          </div>
        ))}

        {isComparison ? (
          <div
            className="absolute top-1/2 left-1/2 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-brand-foreground/20 bg-brand-surface text-brand-accent shadow-lg"
            aria-hidden="true"
          >
            <ArrowRight className="size-4" />
          </div>
        ) : (
          <div
            className="absolute top-1/2 left-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-brand-foreground/30 bg-brand-surface/40 text-brand-foreground backdrop-blur-sm"
            aria-hidden="true"
          >
            <Video className="size-7" strokeWidth={1.5} />
          </div>
        )}
      </div>

      <div className="p-7 lg:p-8">
        <h3
          id={`${feature.id}-title`}
          className="font-heading text-2xl leading-snug tracking-tight text-brand-foreground"
        >
          {feature.title}
        </h3>
        <p className="mt-4 text-sm leading-7 text-brand-foreground/65 sm:text-base">
          {feature.description}
        </p>
      </div>
    </article>
  );
}
