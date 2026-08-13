import { ClerkProvider, useAuth } from '@clerk/tanstack-react-start';
import { type ConvexQueryClient } from '@convex-dev/react-query';
import { type QueryClient } from '@tanstack/react-query';
import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
} from '@tanstack/react-router';
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools';
import { createServerFn } from '@tanstack/react-start';
import { TanStackDevtools } from '@tanstack/react-devtools';
import { auth } from '@clerk/tanstack-react-start/server';
import { type ConvexReactClient } from 'convex/react';
import { ConvexProviderWithClerk } from 'convex/react-clerk';

import appCss from '../styles.css?url';
import { Toaster } from '@/components/ui/toast';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ProtectedRouteGate } from '@/features/auth/components/protectedRouteGate';
import { DesignNotificationListener } from '@/features/notifications/components/designNotificationListener';
import { ThemeProvider } from '@/providers/themeProvider';

const fetchClerkAuth = createServerFn({ method: 'GET' }).handler(async () => {
  const { getToken, userId } = await auth();

  return {
    token: await getToken(),
    userId,
  };
});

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
        title: 'Interior AI',
      },
    ],
    links: [
      {
        rel: 'stylesheet',
        href: appCss,
      },
    ],
  }),
  beforeLoad: async ({ context, location }) => {
    const clerkAuth = await fetchClerkAuth();

    if (clerkAuth.token) {
      context.convexQueryClient.serverHttpClient?.setAuth(clerkAuth.token);
    }

    return {
      ...clerkAuth,
      isPublicRoute: location.pathname === '/',
    };
  },
  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  const { convexClient, isPublicRoute, userId } = Route.useRouteContext();
  const routeContent =
    isPublicRoute || userId ? children : <ProtectedRouteGate />;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <ClerkProvider
          signInForceRedirectUrl="/dashboard"
          signUpForceRedirectUrl="/dashboard"
          afterSignOutUrl="/"
        >
          <ConvexProviderWithClerk client={convexClient} useAuth={useAuth}>
            <ThemeProvider>
              <TooltipProvider>
                <Toaster>
                  {userId ? <DesignNotificationListener /> : null}
                  {routeContent}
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
