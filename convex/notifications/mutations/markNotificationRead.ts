import { v } from 'convex/values';

import { mutation } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';

export const markRead = mutation({
  args: {
    notificationId: v.id('notifications'),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const notification = await ctx.db.get('notifications', args.notificationId);

    if (!notification || notification.userId !== user._id) {
      throw new Error('The notification was not found');
    }

    if (notification.status === 'unread') {
      await ctx.db.patch(notification._id, {
        status: 'read',
        readAt: Date.now(),
      });
    }

    return null;
  },
});
