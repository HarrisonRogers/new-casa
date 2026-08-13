import { UserButton, useUser } from '@clerk/tanstack-react-start';
import { Link, useRouterState } from '@tanstack/react-router';
import { useQuery } from 'convex/react';
import {
  Armchair,
  CircleHelp,
  House,
  Images,
  MessageSquare,
  MoreHorizontal,
  Palette,
  Search,
  Settings,
  WandSparkles,
} from 'lucide-react';

import { api } from '../../../../convex/_generated/api';
import { type Doc } from '../../../../convex/_generated/dataModel';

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
} from '@/components/animate-ui/components/radix/sidebar';
import { Skeleton } from '@/components/ui/skeleton';
import { DesignPreferencesSettings } from '@/features/settings/components/designPreferencesSettings';

export function InteriorSidebar() {
  const { isLoaded, user } = useUser();
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const displayName =
    user?.fullName ?? user?.primaryEmailAddress?.emailAddress ?? 'Account';
  const recentChats = useQuery(api.designChats.queries.listDesignChats.list) as
    Array<Doc<'designChats'>> | undefined;

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" tooltip="Interior AI" asChild>
              <Link to="/">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <WandSparkles />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">Interior AI</span>
                  <span className="truncate text-xs">Design workspace</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Design</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={
                  pathname === '/dashboard' || pathname === '/dashboard/'
                }
                tooltip="Home"
                asChild
              >
                <Link to="/dashboard">
                  <House />
                  <span>Home</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            {recentChats?.slice(0, 5).map((chat) => (
              <SidebarMenuItem key={chat._id}>
                <SidebarMenuButton
                  isActive={pathname === `/dashboard/designs/${chat._id}`}
                  tooltip={chat.title}
                  asChild
                >
                  <Link
                    to="/dashboard/designs/$designChatId"
                    params={{ designChatId: chat._id }}
                  >
                    <MessageSquare />
                    <span>{chat.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={pathname === '/dashboard/my-designs'}
                tooltip="My designs"
                asChild
              >
                <Link to="/dashboard/my-designs">
                  <Images />
                  <span>My designs</span>
                </Link>
              </SidebarMenuButton>
              <SidebarMenuAction showOnHover>
                <MoreHorizontal />
                <span className="sr-only">Design actions</span>
              </SidebarMenuAction>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={pathname === '/dashboard/new-design'}
                tooltip="New design"
                asChild
              >
                <Link to="/dashboard/new-design">
                  <WandSparkles />
                  <span>New design</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Discover</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Products">
                <Armchair />
                <span>Products</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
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
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Search catalogue">
                <Search />
                <span>Search catalogue</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Settings">
              <Settings />
              <span>Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Help">
              <CircleHelp />
              <span>Help</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <div className="flex h-12 items-center gap-2 overflow-hidden rounded-md p-2 group-data-[collapsible=icon]:p-0">
              {isLoaded && user ? (
                <>
                  <UserButton>
                    <UserButton.UserProfilePage
                      label="Preferences"
                      labelIcon={<Palette className="size-4" />}
                      url="design-preferences"
                    >
                      <DesignPreferencesSettings />
                    </UserButton.UserProfilePage>
                  </UserButton>
                  <div className="grid min-w-0 flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                    <span className="truncate font-semibold">
                      {displayName}
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <Skeleton className="size-7 shrink-0 rounded-full" />
                  <Skeleton className="h-4 w-28 group-data-[collapsible=icon]:hidden" />
                </>
              )}
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
