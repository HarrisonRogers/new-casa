import { useState } from 'react';
import { convexQuery } from '@convex-dev/react-query';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown } from 'lucide-react';

import { api } from '../../../../convex/_generated/api';
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from '@/components/animate-ui/components/base/accordion';
import {
  SidebarMenuAction,
  SidebarMenuButton,
} from '@/components/animate-ui/components/radix/sidebar';
import { SidebarDesignList } from './sidebarDesignList';

type SidebarRecentDesignsProps = {
  pathname: string;
  onNavigate: () => void;
};

export function SidebarRecentDesigns({
  pathname,
  onNavigate,
}: SidebarRecentDesignsProps) {
  const [expanded, setExpanded] = useState(false);
  const { data: designs } = useQuery(
    convexQuery(api.designs.queries.listCurrentUserDesigns.list, {}),
  );

  if (!designs?.length) {
    return null;
  }

  return (
    <Accordion
      defaultValue={['recent-designs']}
      className="group-data-[collapsible=icon]:hidden"
    >
      <AccordionItem value="recent-designs">
        <AccordionTrigger
          render={<SidebarMenuAction />}
          aria-label="Toggle design titles"
          className="size-5 flex-none items-center justify-center gap-0 p-0 hover:no-underline [&>svg]:translate-y-0"
        />
        <AccordionPanel className="pt-1 pb-0 pl-6">
          <SidebarDesignList
            designs={designs.slice(0, 5)}
            pathname={pathname}
            onNavigate={onNavigate}
          />
          {designs.length > 5 && (
            <Accordion
              value={expanded ? ['more-designs'] : []}
              onValueChange={(value) => setExpanded(value.length > 0)}
            >
              <AccordionItem value="more-designs">
                <AccordionPanel className="pt-1 pb-0">
                  <SidebarDesignList
                    designs={designs.slice(5, 10)}
                    pathname={pathname}
                    onNavigate={onNavigate}
                  />
                </AccordionPanel>
                <AccordionTrigger
                  render={<SidebarMenuButton />}
                  showArrow={false}
                  className="mt-1 items-center justify-start gap-2 p-2 font-normal text-muted-foreground hover:no-underline"
                >
                  <ChevronDown className="transition-transform duration-200" />
                  <span>{expanded ? 'See less' : 'See more'}</span>
                </AccordionTrigger>
              </AccordionItem>
            </Accordion>
          )}
        </AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
