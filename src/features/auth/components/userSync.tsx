import { useUser } from '@clerk/tanstack-react-start';
import { useQueryClient } from '@tanstack/react-query';
import { Navigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useConvexAuth, useMutation } from 'convex/react';
import { LoaderCircle, RefreshCw } from 'lucide-react';

import { api } from '../../../../convex/_generated/api';
import { Button } from '@/components/ui/button';
import { currentUserQuery } from '@/features/auth/currentUserQuery';

interface UserSyncProps {
  children: React.ReactNode;
}

export function UserSync({ children }: UserSyncProps) {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const { isLoaded, user } = useUser();
  const queryClient = useQueryClient();
  const syncCurrentUser = useMutation(api.users.mutations.syncCurrentUser.sync);
  const [syncedClerkUserId, setSyncedClerkUserId] = useState<string | null>(
    null,
  );
  const [syncError, setSyncError] = useState<unknown>(null);
  const [syncAttempt, setSyncAttempt] = useState(0);
  const email = user?.primaryEmailAddress?.emailAddress;
  const name = user?.fullName ?? user?.username ?? undefined;
  const imageUrl = user?.imageUrl;
  const clerkUserId = user?.id;

  useEffect(() => {
    if (!isAuthenticated || !isLoaded || !clerkUserId) {
      return;
    }

    let cancelled = false;
    setSyncError(null);

    void syncCurrentUser({ email, imageUrl, name })
      .then(async () => {
        await queryClient.query({
          ...currentUserQuery,
          staleTime: 0,
        });

        if (!cancelled) {
          setSyncedClerkUserId(clerkUserId);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setSyncError(error);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    clerkUserId,
    email,
    imageUrl,
    isAuthenticated,
    isLoaded,
    name,
    queryClient,
    syncAttempt,
    syncCurrentUser,
  ]);

  if (!isLoading && !isAuthenticated) {
    return <Navigate replace to="/" />;
  }

  if (syncError) {
    return (
      <main className="flex min-h-svh items-center justify-center bg-background px-6">
        <section className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
          <h1 className="font-heading text-2xl font-semibold text-foreground">
            We couldn&apos;t prepare your profile
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Your account is signed in, but its profile could not be synced. Try
            again to finish setting up your account.
          </p>
          <Button
            className="mt-6"
            onClick={() => setSyncAttempt((attempt) => attempt + 1)}
            type="button"
          >
            <RefreshCw />
            Try again
          </Button>
        </section>
      </main>
    );
  }

  if (
    isLoading ||
    !isLoaded ||
    !clerkUserId ||
    syncedClerkUserId !== clerkUserId
  ) {
    return (
      <main className="flex min-h-svh items-center justify-center bg-background">
        <LoaderCircle
          aria-label="Preparing your profile"
          className="size-6 animate-spin text-primary"
        />
      </main>
    );
  }

  return children;
}
