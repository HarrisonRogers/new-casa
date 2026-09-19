import { Show, SignUpButton } from '@clerk/tanstack-react-start';
import { Link } from '@tanstack/react-router';
import { ArrowUpRight } from 'lucide-react';

import { homeStyles } from '@/features/home/homeStyles';

const actionClassName =
  'inline-flex min-h-12 items-center justify-center gap-5 rounded-full bg-brand-accent px-6 py-3 text-sm font-medium text-brand-light-foreground transition-colors hover:bg-brand-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent';

export function HomeClosingInvitation() {
  return (
    <section
      aria-labelledby="home-invitation-title"
      className="px-6 pt-16 pb-20 sm:px-10 lg:px-12 lg:pt-24"
    >
      <div className="relative isolate mx-auto grid max-w-7xl items-center gap-8 overflow-hidden rounded-3xl border border-brand-accent/15 bg-[#14221c] px-7 pt-12 md:grid-cols-[1.2fr_1fr] md:px-12 md:py-16 lg:px-16 lg:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 -right-40 -z-10 size-[600px] rounded-full bg-[radial-gradient(circle,rgba(134,239,194,0.09),transparent_65%)]"
        />
        <div className="relative z-10">
          <p className="mb-5 text-xs font-medium tracking-[0.2em] text-brand-accent uppercase">
            There’s more to your room
          </p>
          <h2
            id="home-invitation-title"
            className="max-w-lg font-heading text-4xl leading-[1.2] tracking-tight sm:text-5xl"
          >
            Your next chapter
            <br />
            starts <span className="text-brand-accent italic">at home.</span>
          </h2>
          <p className="mt-6 mb-8 max-w-sm text-base leading-relaxed text-brand-foreground/65">
            Bring a photo. Bring a little curiosity.
            <br />
            Let’s see what your space could become.
          </p>
          <Show when="signed-out">
            <SignUpButton mode="modal">
              <button type="button" className={actionClassName}>
                Reimagine my room{' '}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </button>
            </SignUpButton>
          </Show>
          <Show when="signed-in">
            <Link to="/dashboard/new-design" className={actionClassName}>
              Reimagine my room{' '}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </Show>
          <p className="mt-5 text-xs text-brand-foreground/45">
            Imagine it first. Make it yours.
          </p>
        </div>
        <div
          aria-hidden="true"
          className="relative mx-auto h-80 w-full max-w-sm select-none"
        >
          {homeStyles.slice(0, 2).map((style, index) => (
            <div
              key={style.name}
              className={
                index === 0
                  ? 'absolute top-5 left-0 w-[66%] -rotate-12 rounded-lg bg-[#e9e5da] p-2.5 pb-9 shadow-2xl'
                  : 'absolute top-9 right-0 w-[66%] rotate-12 rounded-lg bg-[#e9e5da] p-2.5 pb-9 shadow-2xl'
              }
            >
              <img
                src={style.image}
                alt=""
                loading="lazy"
                width={400}
                height={500}
                className="aspect-[4/5] w-full rounded-sm object-cover"
              />
              <span className="absolute inset-x-0 bottom-3 text-center font-heading text-xs italic text-brand-light-foreground">
                {index === 0 ? 'A fresh perspective.' : 'A little more you.'}
              </span>
            </div>
          ))}
        </div>
      </div>
      <p className="mx-auto mt-8 max-w-lg text-center text-xs leading-relaxed text-brand-foreground/45">
        AI designs are visual planning aids. Explore what’s possible before
        deciding what’s practical for your home.
      </p>
    </section>
  );
}
