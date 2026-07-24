import { createFileRoute } from '@tanstack/react-router';

import {
  SidebarInset,
  SidebarProvider,
} from '@/components/animate-ui/components/radix/sidebar';
import { DesignChat } from '@/features/design-chat/components/designChat';
import { InteriorSidebar } from '@/features/design-chat/components/interiorSidebar';
import { AuthGate } from '@/features/auth/components/authGate';

export const Route = createFileRoute('/')({ component: Home });

export function Home() {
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
