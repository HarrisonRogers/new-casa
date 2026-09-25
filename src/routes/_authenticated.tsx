import { useSuspenseQuery } from '@tanstack/react-query';
import { Navigate, Outlet, createFileRoute, redirect } from '@tanstack/react-router';

import { currentUserQuery } from '@/features/auth/currentUserQuery';
import { OnboardingGate } from '@/features/onboarding/components/onboardingGate';
import { UserSync } from '@/features/auth/components/userSync';
import { ProfileLoadingState } from '@/features/auth/components/profileLoadingState';

function AdminContent() {
  const { data: user } = useSuspenseQuery(currentUserQuery);

  if (user?.role !== 'admin') {
    return <Navigate replace to="/" />;
  }

  return (
    <OnboardingGate>
      <Outlet />
    </OnboardingGate>
  );
}

function AuthenticatedLayout() {
  return (
    <UserSync>
      <AdminContent />
    </UserSync>
  );
}

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: ({ context }) => {
    // Direct requests use the root's server auth result. UserSync gates client visits.
    if (import.meta.env.SSR && !context.userId) {
      throw redirect({ to: '/' });
    }
  },
  pendingComponent: ProfileLoadingState,
  component: AuthenticatedLayout,
});
