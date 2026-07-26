import { SignInButton, SignUpButton } from '@clerk/tanstack-react-start';
import { Authenticated, AuthLoading, Unauthenticated } from 'convex/react';
import { LoaderCircle, WandSparkles } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { UserSync } from '@/features/auth/components/userSync';
import { OnboardingGate } from '@/features/onboarding/components/onboardingGate';

export function AuthGate({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AuthLoading>
        <main className="flex min-h-svh items-center justify-center bg-background">
          <LoaderCircle
            aria-label="Loading your account"
            className="size-6 animate-spin text-muted-foreground"
          />
        </main>
      </AuthLoading>

      <Unauthenticated>
        <main className="flex min-h-svh items-center justify-center bg-background px-6">
          <section className="w-full max-w-md border border-border bg-card p-8 text-center shadow-sm">
            <div className="mx-auto mb-5 flex size-12 items-center justify-center bg-primary text-primary-foreground">
              <WandSparkles className="size-6" />
            </div>
            <h1 className="font-serif text-3xl font-semibold text-foreground">
              Design a room you can bring home
            </h1>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Sign in to save rooms, generate designs, and keep your product
              recommendations together.
            </p>
            <div className="mt-7 flex justify-center gap-3">
              <SignInButton mode="modal">
                <Button size="lg">Sign in</Button>
              </SignInButton>
              <SignUpButton mode="modal">
                <Button size="lg" variant="outline">
                  Create account
                </Button>
              </SignUpButton>
            </div>
          </section>
        </main>
      </Unauthenticated>

      <Authenticated>
        <UserSync />
        <OnboardingGate>{children}</OnboardingGate>
      </Authenticated>
    </>
  );
}
