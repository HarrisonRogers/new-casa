import { convexQuery } from '@convex-dev/react-query';
import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';

import { api } from '../../../convex/_generated/api';
import { ShowcasePage } from '@/features/showcase/components/showcasePage';
import { ShowcasePending } from '@/features/showcase/components/showcasePending';

const recentDesignsQuery = convexQuery(
  api.designs.queries.listRecentPublicDesigns.list,
  {},
);
const topDesignsQuery = convexQuery(
  api.designs.queries.listTopPublicDesigns.list,
  {},
);

function Showcase() {
  const { data: recent } = useSuspenseQuery(recentDesignsQuery);
  const { data: top } = useSuspenseQuery(topDesignsQuery);

  return <ShowcasePage recent={recent} top={top} />;
}

export const Route = createFileRoute('/dashboard/showcase')({
  loader: async ({ context }) => {
    if (!context.userId) {
      return;
    }

    await Promise.all([
      context.queryClient.query({
        ...recentDesignsQuery,
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...topDesignsQuery,
        staleTime: 'static',
      }),
    ]);
  },
  pendingMs: 0,
  pendingMinMs: 300,
  pendingComponent: ShowcasePending,
  component: Showcase,
});
