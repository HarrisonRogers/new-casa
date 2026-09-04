import { HomeFeatureSection } from '@/features/home/components/homeFeatureSection';
import { homeFeatures } from '@/features/home/homeFeatures';

export function HomeFeatures() {
  return (
    <section
      className="px-6 pt-16 pb-24 sm:px-10 sm:pt-20 lg:px-12 lg:pb-32"
      aria-labelledby="home-features-title"
    >
      <div className="mx-auto max-w-7xl">
        <div className="space-y-20 sm:space-y-28 lg:space-y-36">
          {homeFeatures.map((feature, index) => (
            <HomeFeatureSection
              key={feature.id}
              feature={feature}
              imageOnLeft={index % 2 === 1}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
