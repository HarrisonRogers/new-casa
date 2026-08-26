import { convexQuery } from '@convex-dev/react-query';
import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';

import { api } from '../../../convex/_generated/api';
import { DesignDetailsPage } from '@/features/my-designs/components/designDetailsPage';
import { DesignDetailsPending } from '@/features/my-designs/components/designDetailsPending';

function getDesignQuery(designId: string) {
  return convexQuery(api.designs.queries.getCurrentUserDesign.get, {
    designId,
  });
}

export const Route = createFileRoute('/dashboard/my-designs_/$designId')({
  loader: async ({ context, params }) => {
    if (!context.userId) {
      return;
    }

    await context.queryClient.query({
      ...getDesignQuery(params.designId),
      staleTime: 'static',
    });
  },
  pendingMs: 0,
  pendingMinMs: 300,
  pendingComponent: DesignDetailsPending,
  component: DesignDetails,
});

function DesignDetails() {
  const { designId } = Route.useParams();
  const { data: design } = useSuspenseQuery(getDesignQuery(designId));

  return <DesignDetailsPage design={design} />;
}
