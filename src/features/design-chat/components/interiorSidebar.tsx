import { Link, useRouterState } from '@tanstack/react-router';
import {
  GalleryVerticalEnd,
  Images,
  MoreHorizontal,
  Palette,
  WandSparkles,
} from 'lucide-react';

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/components/animate-ui/components/radix/sidebar';
import { SidebarUserMenu } from './sidebarUserMenu';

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
            <SidebarMenuButton size="lg" tooltip="Interior AI" asChild>
              <Link to="/" onClick={handleNavigation}>
                <div className="flex aspect-square size-8 items-center justify-center">
                  <img
                    src="/logo192.png"
                    alt=""
                    className="size-8 object-contain"
                  />
                </div>
                <span className="truncate text-left text-lg leading-tight font-semibold font-serif">
                  Interior AI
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
                isActive={pathname === '/dashboard/showcase'}
                tooltip="Showcase"
                asChild
              >
                <Link to="/dashboard/showcase" onClick={handleNavigation}>
                  <GalleryVerticalEnd />
                  <span>Showcase</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Design</SidebarGroupLabel>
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
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Discover</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Moodboards">
                <Palette />
                <span>Moodboards</span>
              </SidebarMenuButton>
              <SidebarMenuAction showOnHover>
                <MoreHorizontal />
                <span className="sr-only">Moodboard actions</span>
              </SidebarMenuAction>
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
