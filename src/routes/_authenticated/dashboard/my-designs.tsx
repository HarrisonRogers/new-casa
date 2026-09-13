import { convexQuery } from '@convex-dev/react-query';
import { queryOptions, useSuspenseQueries } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';

import { api } from '../../../../convex/_generated/api';
import { MyDesignsPage } from '@/features/my-designs/components/myDesignsPage';
import { MyDesignsPending } from '@/features/my-designs/components/myDesignsPending';

const myDesignsQuery = queryOptions(
  convexQuery(api.designs.queries.listCurrentUserDesigns.list, {
    conversationsOnly: true,
  }),
);
const flythroughsQuery = queryOptions(
  convexQuery(api.roomFlythroughs.queries.listCurrentUserFlythroughs.list, {}),
);

function MyDesigns() {
  const [{ data: designs }, { data: flythroughs }] = useSuspenseQueries({
    queries: [myDesignsQuery, flythroughsQuery],
  });

  return <MyDesignsPage designs={designs} flythroughs={flythroughs} />;
}

export const Route = createFileRoute('/_authenticated/dashboard/my-designs')({
  pendingMs: 0,
  pendingMinMs: 0,
  pendingComponent: MyDesignsPending,
  component: MyDesigns,
});
