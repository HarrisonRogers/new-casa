import { Link } from '@tanstack/react-router';

import type { DesignListItem } from '../../../../convex/designs/validators/design';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/animate-ui/components/radix/sidebar';

type SidebarDesignListProps = {
  designs: Array<Pick<DesignListItem, '_id' | 'title'>>;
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
            isActive={pathname === `/dashboard/my-designs/${design._id}`}
            asChild
          >
            <Link
              to="/dashboard/my-designs/$designId"
              params={{ designId: design._id }}
              title={design.title}
              onClick={onNavigate}
            >
              <span>{design.title}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
