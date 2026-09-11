import { Link, useRouterState } from '@tanstack/react-router';
import {
  Clapperboard,
  Images,
  Palette,
  PencilRuler,
  WandSparkles,
} from 'lucide-react';

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/components/animate-ui/components/radix/sidebar';
import { SidebarUserMenu } from './sidebarUserMenu';
import { SidebarRecentDesigns } from './sidebarRecentDesigns';

export function InteriorSidebar() {
  const { setOpenMobile } = useSidebar();
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const handleNavigation = () => setOpenMobile(false);

  return (
    <Sidebar
      collapsible="icon"
      mobileOutsideInteractionSelector=".clerk-interactive-layer"
    >
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" tooltip="NewCasa" asChild>
              <Link to="/" onClick={handleNavigation}>
                <div className="flex aspect-square size-8 items-center justify-center">
                  <img
                    src="/logo192.png"
                    alt=""
                    className="size-8 object-contain"
                  />
                </div>
                <span className="truncate text-left text-lg leading-tight font-semibold font-serif">
                  NewCasa
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={pathname.startsWith('/dashboard/new-design')}
                tooltip="New design"
                asChild
              >
                <Link to="/dashboard/new-design" onClick={handleNavigation}>
                  <WandSparkles />
                  <span>New design</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={pathname.startsWith('/dashboard/sketch-renders')}
                tooltip="Sketch to render"
                asChild
              >
                <Link to="/dashboard/sketch-renders" onClick={handleNavigation}>
                  <PencilRuler />
                  <span>Sketch to render</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={pathname.startsWith('/dashboard/room-flythroughs')}
                tooltip="Room flythrough"
                asChild
              >
                <Link
                  to="/dashboard/room-flythroughs"
                  onClick={handleNavigation}
                >
                  <Clapperboard />
                  <span>Room flythrough</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={pathname.startsWith('/dashboard/moodboards')}
                tooltip="Moodboards"
                asChild
              >
                <Link to="/dashboard/moodboards" onClick={handleNavigation}>
                  <Palette />
                  <span>Moodboards</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={
                  pathname === '/dashboard/my-designs' ||
                  pathname.startsWith('/dashboard/my-designs/')
                }
                tooltip="My designs"
                asChild
              >
                <Link to="/dashboard/my-designs" onClick={handleNavigation}>
                  <Images />
                  <span>My designs</span>
                </Link>
              </SidebarMenuButton>
              <SidebarRecentDesigns
                pathname={pathname}
                onNavigate={handleNavigation}
              />
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarUserMenu />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
