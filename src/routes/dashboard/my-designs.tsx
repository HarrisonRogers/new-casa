import { convexQuery } from '@convex-dev/react-query';
import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';

import { api } from '../../../convex/_generated/api';
import { MyDesignsPage } from '@/features/my-designs/components/myDesignsPage';
import { MyDesignsPending } from '@/features/my-designs/components/myDesignsPending';

const myDesignsQuery = convexQuery(
  api.designs.queries.listCurrentUserDesigns.list,
  {},
);

export const Route = createFileRoute('/dashboard/my-designs')({
  loader: async ({ context }) => {
    if (!context.userId) {
      return;
    }

    await context.queryClient.ensureQueryData(myDesignsQuery);
  },
  pendingMs: 0,
  pendingMinMs: 300,
  pendingComponent: MyDesignsPending,
  component: MyDesigns,
});

function MyDesigns() {
  const { data: designs } = useSuspenseQuery(myDesignsQuery);

  return <MyDesignsPage designs={designs} />;
}
