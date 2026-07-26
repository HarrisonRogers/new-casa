import { useEffect, useRef } from 'react';
import { useQuery } from 'convex/react';
import { LoaderCircle } from 'lucide-react';

import { api } from '../../../../convex/_generated/api';
import { toast } from '@/components/ui/toast';
import { OnboardingQuiz } from './onboardingQuiz';

export function OnboardingGate({ children }: { children: React.ReactNode }) {
  const user = useQuery(api.users.queries.getCurrentUser.get);
  const wasOnboardingComplete = useRef<boolean | null>(null);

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

  if (user === undefined || user === null) {
    return (
      <main className="flex min-h-svh items-center justify-center bg-background">
        <LoaderCircle
          aria-label="Preparing your profile"
          className="size-6 animate-spin text-primary"
        />
      </main>
    );
  }

  if (!user.onboardingCompletedAt) {
    return <OnboardingQuiz />;
  }

  return children;
}
