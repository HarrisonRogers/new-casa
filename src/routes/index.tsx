import { createFileRoute } from '@tanstack/react-router';

import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarRail,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
} from '@/components/animate-ui/components/radix/sidebar';

export const Route = createFileRoute('/')({ component: Home });

('use client');

export function Home() {
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>Item 1</SidebarMenuItem>
            <SidebarMenuItem>Item 2</SidebarMenuItem>
            <SidebarMenuItem>Item 3</SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Label 1</SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem>Item 1</SidebarMenuItem>
              <SidebarMenuItem>Item 2</SidebarMenuItem>
              <SidebarMenuItem>Item 3</SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Label 2</SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem>Item 1</SidebarMenuItem>
              <SidebarMenuItem>Item 2</SidebarMenuItem>
              <SidebarMenuItem>Item 3</SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>Item 1</SidebarMenuItem>
            <SidebarMenuItem>Item 2</SidebarMenuItem>
            <SidebarMenuItem>Item 3</SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <SidebarTrigger />
      </SidebarInset>
    </SidebarProvider>
  );
}
