import { convexQuery } from '@convex-dev/react-query';
import { Outlet, createFileRoute } from '@tanstack/react-router';

import { api } from '../../../convex/_generated/api';
import {
  SidebarInset,
  SidebarProvider,
} from '@/components/animate-ui/components/radix/sidebar';
import { AuthGate } from '@/features/auth/components/authGate';
import { DashboardHeader } from '@/features/dashboard/components/dashboardHeader';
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
  component: DashboardLayout,
});

function DashboardLayout() {
  const { userId } = Route.useRouteContext();

  return (
    <AuthGate isAuthenticated={Boolean(userId)}>
      <SidebarProvider>
        <InteriorSidebar />
        <SidebarInset className="h-svh overflow-hidden">
          <DashboardHeader />
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <Outlet />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </AuthGate>
  );
}
