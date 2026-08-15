import { createFileRoute } from '@tanstack/react-router';

import { DesignFlow } from '@/features/designFlow/components/designFlow';

export const Route = createFileRoute('/dashboard/new-design')({
  component: NewDesign,
});

function NewDesign() {
  return <DesignFlow />;
}
