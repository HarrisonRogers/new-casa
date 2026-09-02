import ShinyText from '@/components/shinyText';

export function ProfileLoadingState() {
  return (
    <main className="relative isolate flex min-h-svh items-center justify-center overflow-hidden bg-background px-6">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,var(--color-primary)_0,transparent_28%),radial-gradient(circle_at_bottom_right,var(--color-primary)_0,transparent_24%)] opacity-[0.08]"
      />

      <section
        aria-live="polite"
        className="flex max-w-md flex-col items-center text-center"
        role="status"
      >
        <div className="flex items-center justify-center gap-4">
          <div className="relative shrink-0">
            <img
              alt=""
              className="size-14"
              src="/interiorAiLogoWebsiteColors.png"
            />
          </div>

          <h1
            className="font-heading text-left text-2xl font-semibold tracking-wide sm:text-4xl"
            style={{ fontFamily: "'Merriweather Variable', serif" }}
          >
            <ShinyText
              color="var(--foreground)"
              delay={0.35}
              shineColor="var(--primary)"
              speed={1.8}
              spread={120}
              text="Interior AI"
            />
          </h1>
        </div>
      </section>
    </main>
  );
}
