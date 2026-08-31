import { Outlet, createFileRoute } from '@tanstack/react-router';

import {
  SidebarInset,
  SidebarProvider,
} from '@/components/animate-ui/components/radix/sidebar';
import { DashboardHeader } from '@/features/dashboard/components/dashboardHeader';
import { InteriorSidebar } from '@/features/design-chat/components/interiorSidebar';

function DashboardLayout() {
  return (
    <SidebarProvider>
      <InteriorSidebar />
      <SidebarInset className="h-svh overflow-hidden">
        <DashboardHeader />
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export const Route = createFileRoute('/_authenticated/dashboard')({
  component: DashboardLayout,
});
