import { createFileRoute, useParams } from '@tanstack/react-router';

import { DesignJobView } from '@/features/designFlow/components/designJobView';

function DesignJob() {
  const { designJobId } = useParams({
    from: '/_authenticated/dashboard/new-design_/$designJobId',
  });

  return <DesignJobView designJobId={designJobId} />;
}

export const Route = createFileRoute(
  '/_authenticated/dashboard/new-design_/$designJobId',
)({
  component: DesignJob,
});
