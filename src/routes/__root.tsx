import { ClerkProvider, useAuth, useUser } from '@clerk/tanstack-react-start';
import type { ConvexQueryClient } from '@convex-dev/react-query';
import type { QueryClient } from '@tanstack/react-query';
import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
  useRouteContext,
} from '@tanstack/react-router';
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools';
import { TanStackDevtools } from '@tanstack/react-devtools';
import { PostHogProvider, usePostHog } from 'posthog-js/react';
import type { ConvexReactClient } from 'convex/react';
import { ConvexProviderWithClerk } from 'convex/react-clerk';
import { useEffect, useRef } from 'react';

import appCss from '../styles.css?url';
import { NotFoundPage } from '@/components/notFoundPage';
import { Toaster } from '@/components/ui/toast';
import { getClerkAuth } from '@/features/auth/server/getClerkAuth';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ThemeProvider } from '@/providers/themeProvider';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';

function PostHogRoot({ children }: { children: React.ReactNode }) {
  const posthogKey = import.meta.env.VITE_POSTHOG_KEY;
  const posthogHost = import.meta.env.VITE_POSTHOG_HOST;

  if (!posthogKey || !posthogHost) {
    if (import.meta.env.DEV) {
      const missingVariable = posthogKey
        ? 'VITE_POSTHOG_HOST'
        : 'VITE_POSTHOG_KEY';

      throw new Error(
        `${missingVariable} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missingVariable} is configured`,
      );
    }

    return children;
  }

  return (
    <PostHogProvider
      apiKey={posthogKey}
      options={{
        api_host: posthogHost,
        defaults: '2025-05-24',
        capture_exceptions: true,
        debug: import.meta.env.PROD,
      }}
    >
      {children}
    </PostHogProvider>
  );
}

function PostHogIdentity() {
  const { isLoaded, isSignedIn, user } = useUser();
  const posthog = usePostHog();
  const identifiedUserId = useRef<string | null>(null);

  useEffect(() => {
    if (!isLoaded) return;

    if (!isSignedIn || !user) {
      if (identifiedUserId.current) {
        posthog.reset();
        identifiedUserId.current = null;
      }
      return;
    }

    if (identifiedUserId.current === user.id) return;

    if (identifiedUserId.current) {
      posthog.reset();
    }

    posthog.identify(user.id, {
      email: user.primaryEmailAddress?.emailAddress,
      name: user.fullName ?? user.username ?? undefined,
    });
    identifiedUserId.current = user.id;
  }, [isLoaded, isSignedIn, posthog, user]);

  return null;
}

function PostHogIdentityBoundary() {
  if (!import.meta.env.VITE_POSTHOG_KEY || !import.meta.env.VITE_POSTHOG_HOST) {
    return null;
  }

  return <PostHogIdentity />;
}

function RootDocument({ children }: { children: React.ReactNode }) {
  const { convexClient } = useRouteContext({ from: '__root__' });

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <PostHogRoot>
          <ClerkProvider
            signInForceRedirectUrl="/dashboard/my-designs"
            signUpForceRedirectUrl="/dashboard/my-designs"
            afterSignOutUrl="/"
            appearance={{
              signIn: {
                elements: { formFieldInput: 'auth-input' },
              },
              signUp: {
                elements: { formFieldInput: 'auth-input' },
              },
              variables: {
                colorPrimary: 'var(--primary)',
                colorPrimaryForeground: 'var(--primary-foreground)',
                colorBackground: 'var(--background)',
                colorForeground: 'var(--foreground)',
                colorMuted: 'var(--muted)',
                colorMutedForeground: 'var(--muted-foreground)',
                colorNeutral: 'var(--foreground)',
                colorInput: 'var(--background)',
                colorInputForeground: 'var(--foreground)',
                colorBorder: 'var(--border)',
                colorDanger: 'var(--destructive)',
                fontFamily: 'var(--font-sans)',
                borderRadius: 'var(--radius)',
              },
            }}
          >
            <ConvexProviderWithClerk client={convexClient} useAuth={useAuth}>
              <PostHogIdentityBoundary />
              <ThemeProvider>
                <TooltipProvider>
                  <Toaster>
                    {children}
                    <TanStackDevtools
                      config={{
                        position: 'bottom-right',
                      }}
                      plugins={[
                        {
                          name: 'Tanstack Router',
                          render: <TanStackRouterDevtoolsPanel />,
                        },
                      ]}
                    />
                    <Analytics />
                    <SpeedInsights debug={false} />
                  </Toaster>
                </TooltipProvider>
              </ThemeProvider>
            </ConvexProviderWithClerk>
          </ClerkProvider>
        </PostHogRoot>
        <Scripts />
      </body>
    </html>
  );
}

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
  convexClient: ConvexReactClient;
  convexQueryClient: ConvexQueryClient;
}>()({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'NewCasa AI',
      },
    ],
    links: [
      {
        rel: 'stylesheet',
        href: appCss,
      },
      {
        rel: 'icon',
        href: '/favicon.ico',
        type: 'image/x-icon',
      },
      {
        rel: 'apple-touch-icon',
        href: '/logo192.png',
        sizes: '192x192',
      },
      {
        rel: 'manifest',
        href: '/manifest.json',
      },
    ],
  }),
  beforeLoad: async ({ context }) => {
    // Browser navigation uses the live Clerk/Convex providers in UserSync.
    if (!import.meta.env.SSR) {
      return { userId: null };
    }

    const clerkAuth = await getClerkAuth();

    if (clerkAuth.token) {
      context.convexQueryClient.serverHttpClient?.setAuth(clerkAuth.token);
    }

    return {
      userId: clerkAuth.userId,
    };
  },
  shellComponent: RootDocument,
  notFoundComponent: NotFoundPage,
});
