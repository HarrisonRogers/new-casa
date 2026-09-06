import { ClerkProvider, useAuth } from '@clerk/tanstack-react-start';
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
import type { ConvexReactClient } from 'convex/react';
import { ConvexProviderWithClerk } from 'convex/react-clerk';

import appCss from '../styles.css?url';
import { Toaster } from '@/components/ui/toast';
import { getClerkAuth } from '@/features/auth/server/getClerkAuth';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ThemeProvider } from '@/providers/themeProvider';

function RootDocument({ children }: { children: React.ReactNode }) {
  const { convexClient } = useRouteContext({ from: '__root__' });

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <ClerkProvider
          signInForceRedirectUrl="/dashboard/my-designs"
          signUpForceRedirectUrl="/dashboard/my-designs"
          afterSignOutUrl="/"
        >
          <ConvexProviderWithClerk client={convexClient} useAuth={useAuth}>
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
                </Toaster>
              </TooltipProvider>
            </ThemeProvider>
          </ConvexProviderWithClerk>
        </ClerkProvider>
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
});
