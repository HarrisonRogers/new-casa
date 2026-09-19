import { Camera, SlidersHorizontal, Sparkles } from 'lucide-react';

import { HomeInteractiveSurface } from '@/features/home/components/homeInteractiveSurface';

const steps = [
  {
    icon: Camera,
    title: 'Start with your space.',
    description:
      'Upload a photo of the room you already know. Every good idea starts with what’s there.',
    detail: 'Your room, your starting point',
  },
  {
    icon: SlidersHorizontal,
    title: 'Make it personal.',
    description:
      'Share your style, budget, and how much you want to change. A light refresh or a bigger rethink.',
    detail: 'Your taste sets the direction',
  },
  {
    icon: Sparkles,
    title: 'Explore the possibilities.',
    description:
      'See a new direction, refine the details, and save the ideas you love before making a move.',
    detail: 'Room to try something new',
  },
];

export function HomeDesignJourney() {
  return (
    <section
      aria-labelledby="home-journey-title"
      className="px-6 py-16 sm:px-10 lg:px-12 lg:py-24"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="mb-5 text-xs font-medium tracking-[0.2em] text-brand-accent uppercase">
              From what if, to what’s next
            </p>
            <h2
              id="home-journey-title"
              className="font-heading text-3xl leading-tight tracking-tight sm:text-4xl"
            >
              Big ideas. A simple beginning.
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-brand-foreground/65">
            You don’t need to have it all figured out.
            <br />
            That’s what exploring is for.
          </p>
        </div>
        <ol className="grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title}>
              <HomeInteractiveSurface className="flex h-full flex-col rounded-2xl border border-brand-foreground/15 bg-brand-foreground/[0.025] p-7 lg:p-9">
                <div className="mb-14 flex items-center justify-between">
                  <step.icon
                    className="size-6 text-brand-accent"
                    strokeWidth={1.3}
                    aria-hidden="true"
                  />
                  <span
                    aria-hidden="true"
                    className="font-heading text-4xl text-brand-foreground/20"
                  >
                    0{index + 1}
                  </span>
                </div>
                <h3 className="font-heading text-xl leading-snug lg:text-2xl">
                  {step.title}
                </h3>
                <p className="mt-4 pb-8 text-sm leading-7 text-brand-foreground/65">
                  {step.description}
                </p>
                <p className="mt-auto border-t border-brand-foreground/10 pt-5 text-xs text-brand-accent/80">
                  {step.detail}
                </p>
              </HomeInteractiveSurface>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
