import { useClerk } from '@clerk/tanstack-react-start';
import { LogIn } from 'lucide-react';
import { useCallback, useEffect } from 'react';

import { Button } from '@/components/ui/button';
import { useLocation } from '@tanstack/react-router';

export function ProtectedRouteGate() {
  const clerk = useClerk();
  const { pathname } = useLocation();
  const openSignIn = useCallback(() => {
    clerk.openSignIn({ forceRedirectUrl: pathname });
  }, [clerk, pathname]);

  useEffect(() => {
    openSignIn();
  }, [openSignIn]);

  return (
    <main className="flex min-h-svh items-center justify-center bg-background px-6">
      <section className="w-full max-w-md border border-border bg-card p-8 text-center shadow-sm">
        <h1 className="font-serif text-3xl font-semibold text-foreground">
          Sign in to continue
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Your account is required to view this page.
        </p>
        <Button className="mt-7" onClick={openSignIn} size="lg" type="button">
          <LogIn />
          Sign in
        </Button>
      </section>
    </main>
  );
}
