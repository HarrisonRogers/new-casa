import { createFileRoute } from '@tanstack/react-router';

import { DesignJobView } from '@/features/designFlow/components/designJobView';

export const Route = createFileRoute('/dashboard/new-design_/$designJobId')({
  component: DesignJob,
});

function DesignJob() {
  const { designJobId } = Route.useParams();

  return <DesignJobView designJobId={designJobId} />;
}
