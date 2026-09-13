import { Link } from '@tanstack/react-router';

import type { SidebarDesignListItem } from '../../../../convex/designs/validators/design';
import { Spinner } from '@/components/ui/spinner';
import { designDestination } from '@/features/my-designs/designDestination';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/animate-ui/components/radix/sidebar';

type SidebarDesignListProps = {
  designs: Array<SidebarDesignListItem>;
  pathname: string;
  onNavigate: () => void;
};

export function SidebarDesignList({
  designs,
  pathname,
  onNavigate,
}: SidebarDesignListProps) {
  return (
    <SidebarMenu aria-label="Recent designs">
      {designs.map((design) => (
        <SidebarMenuItem key={design._id}>
          <SidebarMenuButton
            isActive={
              pathname ===
              (design.conversationId
                ? `/dashboard/my-designs/${design.conversationId}`
                : `/dashboard/my-designs/${design._id}`)
            }
            asChild
          >
            <Link
              {...designDestination(design)}
              title={design.title}
              onClick={onNavigate}
            >
              <span className="min-w-0 truncate">{design.title}</span>
              {design.isRefining ? (
                <Spinner
                  className="shrink-0 text-sidebar-primary"
                  aria-label="Rendering refinement"
                />
              ) : design.hasUnseenRefinement ? (
                <span
                  className="size-2 shrink-0 rounded-full bg-white ring-1 ring-black/15"
                  role="status"
                  aria-label="Refinement ready to review"
                />
              ) : null}
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
