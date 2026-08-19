import { createFileRoute } from '@tanstack/react-router';

import { NewDesignPage } from '@/features/designFlow/components/newDesignPage';

export const Route = createFileRoute('/dashboard/new-design')({
  component: NewDesign,
});

function NewDesign() {
  return <NewDesignPage />;
}
