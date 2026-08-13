import { createFileRoute } from '@tanstack/react-router';

import { type Id } from '../../../convex/_generated/dataModel';
import { PersistedDesignChat } from '@/features/design-chat/components/persistedDesignChat';

export const Route = createFileRoute('/dashboard/designs/$designChatId')({
  component: DesignChatRoute,
});

function DesignChatRoute() {
  const { designChatId } = Route.useParams();

  return (
    <PersistedDesignChat designChatId={designChatId as Id<'designChats'>} />
  );
}
