import { UserSync } from '@/features/auth/components/userSync';
import { OnboardingGate } from '@/features/onboarding/components/onboardingGate';

interface AuthGateProps {
  children: React.ReactNode;
}

export function AuthGate({ children }: AuthGateProps) {
  return (
    <>
      <UserSync />
      <OnboardingGate>{children}</OnboardingGate>
    </>
  );
}
