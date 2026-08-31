import { convexQuery } from '@convex-dev/react-query';
import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';

import { api } from '../../../../convex/_generated/api';
import { MyDesignsPage } from '@/features/my-designs/components/myDesignsPage';
import { MyDesignsPending } from '@/features/my-designs/components/myDesignsPending';

const myDesignsQuery = convexQuery(
  api.designs.queries.listCurrentUserDesigns.list,
  {},
);

function MyDesigns() {
  const { data: designs } = useSuspenseQuery(myDesignsQuery);

  return <MyDesignsPage designs={designs} />;
}

export const Route = createFileRoute('/_authenticated/dashboard/my-designs')({
  pendingMs: 0,
  pendingMinMs: 300,
  pendingComponent: MyDesignsPending,
  component: MyDesigns,
});
