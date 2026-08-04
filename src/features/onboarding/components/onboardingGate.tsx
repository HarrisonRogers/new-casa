import { convexQuery } from '@convex-dev/react-query';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { LoaderCircle, RefreshCw } from 'lucide-react';

import { api } from '../../../../convex/_generated/api';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { OnboardingQuiz } from './onboardingQuiz';

export function OnboardingGate({ children }: { children: React.ReactNode }) {
  const { data: user } = useSuspenseQuery(
    convexQuery(api.users.queries.getCurrentUser.get, {}),
  );
  const wasOnboardingComplete = useRef<boolean | null>(null);
  const [hasUserSyncTimedOut, setHasUserSyncTimedOut] = useState(false);

  useEffect(() => {
    if (!user) {
      return;
    }

    const isOnboardingComplete = Boolean(user.onboardingCompletedAt);

    if (wasOnboardingComplete.current === false && isOnboardingComplete) {
      toast.add({
        id: 'onboarding-complete',
        title: 'Onboarding complete',
        description:
          'Your preferences are saved. Let’s design your first room.',
        type: 'success',
      });
    }

    wasOnboardingComplete.current = isOnboardingComplete;
  }, [user]);

  useEffect(() => {
    if (user !== null) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setHasUserSyncTimedOut(true);
    }, 8_000);

    return () => window.clearTimeout(timeout);
  }, [user]);

  if (user === null && !hasUserSyncTimedOut) {
    return (
      <main className="flex min-h-svh items-center justify-center bg-background">
        <LoaderCircle
          aria-label="Preparing your profile"
          className="size-6 animate-spin text-primary"
        />
      </main>
    );
  }

  if (user === null) {
    return (
      <main className="flex min-h-svh items-center justify-center bg-background px-6">
        <section className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
          <h1 className="font-heading text-2xl font-semibold text-foreground">
            We couldn&apos;t prepare your profile
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Your account setup is taking longer than expected. Try again to
            restart the profile sync.
          </p>
          <Button
            className="mt-6"
            onClick={() => window.location.reload()}
            type="button"
          >
            <RefreshCw />
            Try again
          </Button>
        </section>
      </main>
    );
  }

  if (!user.onboardingCompletedAt) {
    return <OnboardingQuiz />;
  }

  return children;
}
