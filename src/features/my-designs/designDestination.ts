import type { DesignListItem } from '../../../convex/designs/validators/design';

export function designDestination(
  design: Pick<DesignListItem, '_id' | 'conversationId'>,
) {
  return {
    to: '/dashboard/my-designs/$chatId' as const,
    params: { chatId: design.conversationId ?? design._id },
  };
}
