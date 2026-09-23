import { HomeSpiralGallery } from '@/features/home/components/homeSpiralGallery';

export function HomeHero() {
  return (
    <section
      className="relative z-10 flex min-h-svh items-center overflow-hidden px-6 pt-32 pb-10 sm:px-10 lg:px-12 lg:pt-28"
      aria-labelledby="home-title"
      aria-describedby="home-tagline"
    >
      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-6 md:grid-cols-2 md:gap-8 lg:gap-12">
        <div className="relative z-10 max-w-xl md:py-12">
          <h2
            id="home-title"
            className="animate-in fade-in slide-in-from-bottom-6 fill-mode-both duration-1400 delay-150 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:animate-none font-heading text-[clamp(3rem,6vw,5.5rem)] leading-[1.12] font-medium tracking-[-0.055em] text-foreground dark:text-brand-foreground"
          >
            Your space
            <br />
            <span className="text-primary-text dark:text-brand-accent">
              Reimagined.
            </span>
          </h2>
          <p
            id="home-tagline"
            className="animate-in fade-in slide-in-from-bottom-6 fill-mode-both duration-1400 delay-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:animate-none mt-3 max-w-md text-base leading-relaxed text-muted-foreground dark:text-brand-foreground/65 sm:text-lg lg:mt-9 lg:text-xl"
          >
            Turn your room into a home you love. With AI-powered design that you
            will love.
          </p>
        </div>

        <HomeSpiralGallery />
      </div>
    </section>
  );
}
