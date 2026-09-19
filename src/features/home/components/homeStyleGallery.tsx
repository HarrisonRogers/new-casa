import { ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';

import { HomeInteractiveSurface } from '@/features/home/components/homeInteractiveSurface';
import { homeStyles } from '@/features/home/homeStyles';
import { cn } from '@/lib/utils';

export function HomeStyleGallery() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const reducedMotion = useReducedMotion();
  const selectedStyle = homeStyles[selectedIndex];

  return (
    <section
      id="find-your-style"
      aria-labelledby="home-style-title"
      className="px-6 py-20 sm:px-10 lg:px-12 lg:py-28"
    >
      <div className="mx-auto max-w-7xl border-t border-brand-foreground/15 pt-16 lg:pt-20">
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="mb-5 text-xs font-medium tracking-[0.2em] text-brand-accent uppercase">
              A feeling, before a floor plan
            </p>
            <h2
              id="home-style-title"
              className="font-heading text-4xl leading-tight tracking-tight sm:text-5xl"
            >
              Find your kind
              <br />
              of{' '}
              <span className="text-brand-accent italic">feels like home.</span>
            </h2>
          </div>
          <p className="max-w-xs text-base leading-relaxed text-brand-foreground/65">
            A few directions to get you dreaming. Pick a mood and see what
            speaks to you.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.65fr_1fr] lg:gap-14">
          <HomeInteractiveSurface
            tilt
            className="rounded-2xl border border-brand-foreground/15 bg-brand-surface"
          >
            <div
              id="home-style-preview"
              className="relative aspect-[4/3] sm:aspect-[3/2]"
              role="region"
              aria-label={`${selectedStyle.name} inspiration`}
            >
              <motion.img
                key={selectedStyle.image}
                src={selectedStyle.image}
                alt={selectedStyle.alt}
                loading="lazy"
                width={1400}
                height={933}
                initial={{ opacity: reducedMotion ? 1 : 0.4 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <span className="absolute top-5 left-5 rounded-full border border-white/30 bg-black/25 px-3 py-1.5 text-[10px] font-medium tracking-[0.15em] text-white uppercase backdrop-blur-md">
                The mood collection / 0{selectedIndex + 1}
              </span>
              <div
                className="absolute inset-x-0 bottom-0 p-6 sm:p-8"
                aria-live="polite"
                aria-atomic="true"
              >
                <p className="font-heading text-2xl leading-snug text-white sm:text-3xl">
                  {selectedStyle.mood}
                </p>
                <p className="mt-2 text-xs text-white/80 sm:text-sm">
                  {selectedStyle.materials}
                </p>
              </div>
            </div>
          </HomeInteractiveSurface>

          <div className="flex flex-col justify-between">
            <div role="group" aria-label="Explore interior styles">
              {homeStyles.map((style, index) => (
                <button
                  key={style.name}
                  type="button"
                  aria-pressed={index === selectedIndex}
                  aria-controls="home-style-preview"
                  onClick={() => setSelectedIndex(index)}
                  className={cn(
                    'group flex w-full gap-4 border-b border-brand-foreground/15 px-3 py-6 text-left transition-colors first:pt-4 hover:bg-brand-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent',
                    index === selectedIndex && 'bg-brand-foreground/5',
                  )}
                >
                  <span
                    className={cn(
                      'mt-1 text-xs tabular-nums',
                      index === selectedIndex
                        ? 'text-brand-accent'
                        : 'text-brand-foreground/45',
                    )}
                  >
                    0{index + 1}
                  </span>
                  <span className="flex-1">
                    <span
                      className={cn(
                        'block font-heading text-xl sm:text-2xl',
                        index === selectedIndex && 'text-brand-accent',
                      )}
                    >
                      {style.name}
                    </span>
                    <span className="mt-2 block max-w-xs text-sm leading-relaxed text-brand-foreground/65">
                      {style.description}
                    </span>
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className={cn(
                      'mt-1 size-5 shrink-0 transition-transform motion-reduce:transition-none',
                      index === selectedIndex
                        ? 'text-brand-accent'
                        : 'text-brand-foreground/35 group-hover:-translate-y-0.5 group-hover:translate-x-0.5',
                    )}
                  />
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between gap-4 px-3 pt-6">
              <span className="text-xs text-brand-foreground/55">
                A palette to build on
              </span>
              <div className="flex -space-x-1.5" aria-hidden="true">
                {selectedStyle.palette.map((color) => (
                  <span
                    key={color}
                    className="size-7 rounded-full border-2 border-brand-surface"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
        <p className="mt-5 text-xs text-brand-foreground/45">
          Style inspiration photography. Your AI design starts with your own
          room.
        </p>
      </div>
    </section>
  );
}
