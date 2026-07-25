import { createFileRoute } from '@tanstack/react-router';

import {
  SidebarInset,
  SidebarProvider,
} from '@/components/animate-ui/components/radix/sidebar';
import { AuthGate } from '@/features/auth/components/authGate';
import { DesignChat } from '@/features/design-chat/components/designChat';
import { InteriorSidebar } from '@/features/design-chat/components/interiorSidebar';

export const Route = createFileRoute('/dashboard')({ component: Dashboard });

function Dashboard() {
  return (
    <AuthGate>
      <SidebarProvider>
        <InteriorSidebar />
        <SidebarInset className="h-svh overflow-hidden">
          <DesignChat />
        </SidebarInset>
      </SidebarProvider>
    </AuthGate>
  );
}
