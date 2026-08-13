import { useEffect, useRef } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useMutation, useQuery } from 'convex/react';

import { api } from '../../../../convex/_generated/api';
import type { Id } from '../../../../convex/_generated/dataModel';
import { toast } from '@/components/ui/toast';

type DesignNotification = {
  _id: Id<'notifications'>;
  designChatId: Id<'designChats'>;
  title: string;
  message: string;
};

export function DesignNotificationListener() {
  const navigate = useNavigate();
  const notifications = useQuery(
    api.notifications.queries.listUnreadNotifications.list,
  ) as DesignNotification[] | undefined;
  const markRead = useMutation(
    api.notifications.mutations.markNotificationRead.markRead,
  );
  const dismiss = useMutation(
    api.notifications.mutations.dismissNotification.dismiss,
  );
  const displayedNotificationIds = useRef(new Set<Id<'notifications'>>());

  useEffect(() => {
    if (!notifications) {
      return;
    }

    for (const notification of notifications) {
      if (displayedNotificationIds.current.has(notification._id)) {
        continue;
      }

      displayedNotificationIds.current.add(notification._id);
      toast.add({
        id: `design-notification-${notification._id}`,
        title: notification.title,
        description: notification.message,
        type: 'success',
        timeout: 0,
        actionProps: {
          children: 'Open chat',
          onClick: () => {
            void markRead({ notificationId: notification._id });
            void navigate({
              to: '/dashboard/designs/$designChatId',
              params: { designChatId: notification.designChatId },
            });
          },
        },
        onClose: () => {
          void dismiss({ notificationId: notification._id });
        },
      });
    }
  }, [dismiss, markRead, navigate, notifications]);

  return null;
}
