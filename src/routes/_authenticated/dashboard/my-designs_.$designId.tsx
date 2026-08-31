import { convexQuery } from '@convex-dev/react-query';
import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute, useParams } from '@tanstack/react-router';

import { api } from '../../../../convex/_generated/api';
import { DesignDetailsPage } from '@/features/my-designs/components/designDetailsPage';
import { DesignDetailsPending } from '@/features/my-designs/components/designDetailsPending';

function getDesignQuery(designId: string) {
  return convexQuery(api.designs.queries.getCurrentUserDesign.get, {
    designId,
  });
}

function DesignDetails() {
  const { designId } = useParams({
    from: '/_authenticated/dashboard/my-designs_/$designId',
  });
  const { data: design } = useSuspenseQuery(getDesignQuery(designId));

  return <DesignDetailsPage design={design} />;
}

export const Route = createFileRoute(
  '/_authenticated/dashboard/my-designs_/$designId',
)({
  pendingMs: 0,
  pendingMinMs: 300,
  pendingComponent: DesignDetailsPending,
  component: DesignDetails,
});
