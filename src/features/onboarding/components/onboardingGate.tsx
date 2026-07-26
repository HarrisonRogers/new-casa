import { useQuery } from 'convex/react';
import { LoaderCircle } from 'lucide-react';

import { api } from '../../../../convex/_generated/api';
import { OnboardingQuiz } from './onboardingQuiz';

export function OnboardingGate({ children }: { children: React.ReactNode }) {
  const user = useQuery(api.users.queries.getCurrentUser.get);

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
