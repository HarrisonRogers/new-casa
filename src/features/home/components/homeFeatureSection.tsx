import { HomeFeaturePreview } from '@/features/home/components/homeFeaturePreview';
import type { HomeFeature } from '@/features/home/homeFeatures';
import { cn } from '@/lib/utils';

type HomeFeatureSectionProps = {
  feature: HomeFeature;
  imageOnLeft: boolean;
};

export function HomeFeatureSection({
  feature,
  imageOnLeft,
}: HomeFeatureSectionProps) {
  return (
    <section
      className="grid items-center gap-8 md:grid-cols-2 md:gap-12 lg:gap-20"
      aria-labelledby={`${feature.id}-title`}
    >
      <div className={cn('max-w-lg', imageOnLeft && 'md:order-2')}>
        <h3
          id={`${feature.id}-title`}
          className="font-heading text-3xl leading-tight tracking-tight text-foreground dark:text-brand-foreground lg:text-4xl"
        >
          {feature.title}
        </h3>
        <p className="mt-5 text-base leading-relaxed text-muted-foreground dark:text-brand-foreground/65 lg:text-lg">
          {feature.description}
        </p>
      </div>

      <div className={cn('min-w-0', imageOnLeft && 'md:order-1')}>
        <HomeFeaturePreview feature={feature} />
      </div>
    </section>
  );
}
