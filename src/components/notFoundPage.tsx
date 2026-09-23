import { Show } from '@clerk/tanstack-react-start';
import { Link } from '@tanstack/react-router';
import { ArrowRight, House } from 'lucide-react';

import { ButtonLink } from '@/components/ui/link';

export function NotFoundPage() {
  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <header className="px-6 py-6 sm:px-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <img src="/logo192.png" alt="" className="size-8 object-contain" />
          <span className="font-heading text-xl font-semibold tracking-tight">
            NewCasa
          </span>
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-16">
        <div className="w-full max-w-lg text-center">
          <p className="text-sm font-medium tracking-[0.2em] text-muted-foreground">
            PAGE NOT FOUND
          </p>
          <h1 className="mt-4 font-heading text-3xl leading-tight tracking-tight sm:text-4xl">
            This room doesn’t exist.
          </h1>
          <p className="mx-auto mt-5 max-w-sm text-base leading-relaxed text-muted-foreground">
            The page you’re looking for may have moved, or the link may be
            incorrect. Let’s get you back to a familiar space.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink to="/" size="lg" className="h-11 px-5 text-sm">
              <House aria-hidden="true" />
              Go home
            </ButtonLink>
            <Show when="signed-in">
              <ButtonLink
                to="/dashboard/my-designs"
                variant="outline"
                size="lg"
                className="h-11 px-5 text-sm"
              >
                Go to dashboard
                <ArrowRight aria-hidden="true" />
              </ButtonLink>
            </Show>
          </div>
        </div>
      </main>
    </div>
  );
}
