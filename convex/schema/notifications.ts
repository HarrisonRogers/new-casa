import { defineTable } from 'convex/server';
import { v } from 'convex/values';

export const notificationTypeValidator = v.literal('designChatCompleted');
export const notificationStatusValidator = v.union(
  v.literal('unread'),
  v.literal('read'),
  v.literal('dismissed'),
);

export const notifications = defineTable({
  userId: v.id('users'),
  type: notificationTypeValidator,
  designJobId: v.id('designJobs'),
  designChatId: v.id('designChats'),
  title: v.string(),
  message: v.string(),
  status: notificationStatusValidator,
  createdAt: v.number(),
  readAt: v.optional(v.number()),
  dismissedAt: v.optional(v.number()),
})
  .index('by_userId_and_status_and_createdAt', [
    'userId',
    'status',
    'createdAt',
  ])
  .index('by_designJobId', ['designJobId'])
  .index('by_designChatId', ['designChatId']);
