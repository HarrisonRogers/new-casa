import { Outlet, createFileRoute, redirect } from '@tanstack/react-router';

import { OnboardingGate } from '@/features/onboarding/components/onboardingGate';
import { UserSync } from '@/features/auth/components/userSync';
import { ProfileLoadingState } from '@/features/auth/components/profileLoadingState';

function AuthenticatedLayout() {
  return (
    <UserSync>
      <OnboardingGate>
        <Outlet />
      </OnboardingGate>
    </UserSync>
  );
}

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: ({ context }: { context: { userId: string } }) => {
    // Direct requests use the root's server auth result. UserSync gates client visits.
    if (import.meta.env.SSR && !context.userId) {
      throw redirect({ to: '/' });
    }
  },
  pendingComponent: ProfileLoadingState,
  component: AuthenticatedLayout,
});
