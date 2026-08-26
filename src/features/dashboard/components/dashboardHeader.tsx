import { useRouterState } from '@tanstack/react-router';
import { Plus } from 'lucide-react';

import { SidebarTrigger } from '@/components/animate-ui/components/radix/sidebar';
import { ButtonLink } from '@/components/ui/link';

export function DashboardHeader() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const isNewDesignRoute = pathname.startsWith('/dashboard/new-design');

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border/70 bg-background/80 px-3 backdrop-blur md:px-5">
      <SidebarTrigger />

      {!isNewDesignRoute && (
        <ButtonLink
          to="/dashboard/new-design"
          variant="outline"
          className="rounded-full"
        >
          <Plus />
          <span className="hidden sm:inline">New design</span>
        </ButtonLink>
      )}
    </header>
  );
}
