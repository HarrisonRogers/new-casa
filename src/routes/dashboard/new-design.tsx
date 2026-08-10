import { createFileRoute } from '@tanstack/react-router';

import { DesignChat } from '@/features/design-chat/components/designChat';

export const Route = createFileRoute('/dashboard/new-design')({
  component: NewDesign,
});

function NewDesign() {
  return <DesignChat />;
}
