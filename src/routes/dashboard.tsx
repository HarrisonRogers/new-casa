import { convexQuery } from '@convex-dev/react-query';
import { createFileRoute } from '@tanstack/react-router';

import { api } from '../../convex/_generated/api';
import {
  SidebarInset,
  SidebarProvider,
} from '@/components/animate-ui/components/radix/sidebar';
import { AuthGate } from '@/features/auth/components/authGate';
import { DesignChat } from '@/features/design-chat/components/designChat';
import { InteriorSidebar } from '@/features/design-chat/components/interiorSidebar';

export const Route = createFileRoute('/dashboard')({
  loader: async ({ context }) => {
    if (!context.userId) {
      return;
    }

    await context.queryClient.ensureQueryData(
      convexQuery(api.users.queries.getCurrentUser.get, {}),
    );
  },
  component: Dashboard,
});

function Dashboard() {
  const { userId } = Route.useRouteContext();

  return (
    <AuthGate isAuthenticated={Boolean(userId)}>
      <SidebarProvider>
        <InteriorSidebar />
        <SidebarInset className="h-svh overflow-hidden">
          <DesignChat />
        </SidebarInset>
      </SidebarProvider>
    </AuthGate>
  );
}
