import { UserButton, useClerk, useUser } from '@clerk/tanstack-react-start';
import { CircleHelp, Palette, Settings, User } from 'lucide-react';

import { Skeleton } from '@/components/ui/skeleton';
import { DesignPreferencesSettings } from '@/features/settings/components/designPreferencesSettings';

const handlePlaceholderAction = () => undefined;
const userProfileAppearance = {
  elements: {
    modalBackdrop:
      'clerk-interactive-layer pointer-events-auto! z-[2147483646]!',
    modalContent:
      'clerk-interactive-layer pointer-events-auto! z-[2147483647]!',
  },
};

export function SidebarUserMenu() {
  const clerk = useClerk();
  const { isLoaded, user } = useUser();

  const handleOpenProfile = () => {
    const mobileSidebar = document.querySelector<HTMLElement>(
      '[data-sidebar="sidebar"][data-mobile="true"]',
    );

    clerk.openUserProfile({
      appearance: userProfileAppearance,
      // Keep Clerk inside Radix's modal boundary on mobile.
      ...(mobileSidebar && { getContainer: () => mobileSidebar }),
    });
  };

  if (!isLoaded || !user) {
    return (
      <div className="flex h-12 items-center gap-2 overflow-hidden rounded-md p-2 group-data-[collapsible=icon]:p-0">
        <Skeleton className="size-7 shrink-0 rounded-full" />
        <Skeleton className="h-4 w-28 group-data-[collapsible=icon]:hidden" />
      </div>
    );
  }

  return (
    <UserButton
      showName
      appearance={{
        elements: {
          rootBox: 'w-full! group-data-[collapsible=icon]:w-auto!',
          userButtonBox:
            'relative w-full! group-data-[collapsible=icon]:w-auto! left-1',
          userButtonTrigger:
            'h-12! w-full! justify-start rounded-md p-2 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!',
          avatarBox: 'size-7',
          userButtonOuterIdentifier:
            'pointer-events-none absolute! left-7! top-1/2! m-0! max-w-[calc(100%-3rem)] -translate-y-1/2 truncate text-sm font-semibold text-sidebar-foreground group-data-[collapsible=icon]:hidden!',
          userButtonPopoverRootBox:
            'clerk-interactive-layer pointer-events-auto! z-[2147483647]!',
          userButtonPopoverCard:
            'clerk-interactive-layer pointer-events-auto! z-[2147483647]!',
          userButtonPopoverActionButton__manageAccount: 'hidden!',
        },
      }}
      userProfileProps={{
        appearance: userProfileAppearance,
      }}
    >
      <UserButton.MenuItems>
        <UserButton.Action
          label="Profile"
          labelIcon={<User className="size-4" />}
          onClick={handleOpenProfile}
        />
        <UserButton.Action
          label="Settings"
          labelIcon={<Settings className="size-4" />}
          open="design-preferences"
        />
        <UserButton.Action
          label="Help"
          labelIcon={<CircleHelp className="size-4" />}
          onClick={handlePlaceholderAction}
        />
        <UserButton.Action label="signOut" />
        <UserButton.Action label="manageAccount" />
      </UserButton.MenuItems>
      <UserButton.UserProfilePage
        label="Preferences"
        labelIcon={<Palette className="size-4" />}
        url="design-preferences"
      >
        <DesignPreferencesSettings />
      </UserButton.UserProfilePage>
    </UserButton>
  );
}
