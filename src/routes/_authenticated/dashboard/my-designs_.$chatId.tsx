import { convexQuery } from '@convex-dev/react-query';
import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute, Navigate, useParams } from '@tanstack/react-router';
import { api } from '../../../../convex/_generated/api';
import { DesignConversation } from '@/features/designRefinement/components/designConversation';
import { DesignDetailsPending } from '@/features/my-designs/components/designDetailsPending';

function DesignChat() {
  const { chatId } = useParams({
    from: '/_authenticated/dashboard/my-designs_/$chatId',
  });
  const { data: chat } = useSuspenseQuery(
    convexQuery(api.designJobs.queries.resolveDesignChat.resolve, { chatId }),
  );
  if (!chat)
    return (
      <div className="p-8 text-sm text-muted-foreground">
        Design not found beans.
      </div>
    );
  if (!chat.rootDesignId)
    return (
      <Navigate
        to="/dashboard/new-design/$designJobId"
        params={{ designJobId: chat.chatId }}
        replace
      />
    );
  if (chat.chatId !== chatId)
    return (
      <Navigate
        to="/dashboard/my-designs/$chatId"
        params={{ chatId: chat.chatId }}
        replace
      />
    );
  return (
    <DesignConversation key={chat.chatId} rootDesignId={chat.rootDesignId} />
  );
}

export const Route = createFileRoute(
  '/_authenticated/dashboard/my-designs_/$chatId',
)({
  pendingMs: 0,
  pendingMinMs: 300,
  pendingComponent: DesignDetailsPending,
  component: DesignChat,
});
