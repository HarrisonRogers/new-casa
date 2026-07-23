import { createFileRoute } from '@tanstack/react-router';

import {
  SidebarInset,
  SidebarProvider,
} from '@/components/animate-ui/components/radix/sidebar';
import { DesignChat } from '@/features/design-chat/components/designChat';
import { InteriorSidebar } from '@/features/design-chat/components/interiorSidebar';

export const Route = createFileRoute('/')({ component: Home });

export function Home() {
  return (
    <SidebarProvider>
      <InteriorSidebar />
      <SidebarInset className="h-svh overflow-hidden">
        <DesignChat />
      </SidebarInset>
    </SidebarProvider>
  );
}
