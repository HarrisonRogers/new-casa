import { Outlet, createFileRoute, redirect } from '@tanstack/react-router';

import { OnboardingGate } from '@/features/onboarding/components/onboardingGate';
import { UserSync } from '@/features/auth/components/userSync';
import { getClerkAuth } from '@/features/auth/server/getClerkAuth';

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
  beforeLoad: async () => {
    const clerkAuth = await getClerkAuth();

    if (!clerkAuth.userId) {
      throw redirect({ to: '/' });
    }

    return { userId: clerkAuth.userId };
  },
  component: AuthenticatedLayout,
});
