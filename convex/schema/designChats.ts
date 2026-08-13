import { defineTable } from 'convex/server';
import { v } from 'convex/values';

export const designChats = defineTable({
  userId: v.id('users'),
  title: v.string(),
  creationKey: v.string(),
  latestJobId: v.optional(v.id('designJobs')),
  createdAt: v.number(),
  updatedAt: v.number(),
})
  .index('by_userId_and_updatedAt', ['userId', 'updatedAt'])
  .index('by_userId_and_creationKey', ['userId', 'creationKey']);
