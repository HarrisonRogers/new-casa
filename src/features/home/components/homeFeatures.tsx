import { HomeFeatureCard } from '@/features/home/components/homeFeatureCard';
import { homeFeatures } from '@/features/home/homeFeatures';

export function HomeFeatures() {
  return (
    <section
      className="px-6 pt-16 pb-24 sm:px-10 sm:pt-20 lg:px-12 lg:pb-32"
      aria-labelledby="home-features-title"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 lg:mb-14">
          <h2
            id="home-features-title"
            className="font-heading text-3xl leading-tight tracking-tight text-brand-foreground sm:text-4xl"
          >
            From empty room to a new look and feel in minutes.{' '}
            <span className="text-brand">
              We give you the tools to create what you could have only ever
              dreamed of!
            </span>
          </h2>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {homeFeatures.map((feature) => (
            <HomeFeatureCard key={feature.id} feature={feature} />
          ))}
        </div>
      </div>
    </section>
  );
}
