import { Video } from 'lucide-react';

import { ImageComparisonSlider } from '@/components/imageComparisonSlider';
import type { HomeFeature } from '@/features/home/homeFeatures';

export function HomeFeaturePreview({ feature }: { feature: HomeFeature }) {
  const before = feature.images.at(0);
  const after = feature.images.at(1);

  if (feature.preview === 'comparison' && before && after) {
    return <ImageComparisonSlider before={before} after={after} />;
  }

  return (
    <div className="relative aspect-video overflow-hidden rounded-3xl md:aspect-4/3">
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

      <div
        className="absolute top-1/2 left-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-brand-foreground/30 bg-brand-surface/40 text-brand-foreground backdrop-blur-sm"
        aria-hidden="true"
      >
        <Video className="size-7" strokeWidth={1.5} />
      </div>
    </div>
  );
}
