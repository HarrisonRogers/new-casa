import { defineTable } from 'convex/server';
import { v } from 'convex/values';

export const designVotes = defineTable({
  designId: v.id('designs'),
  userId: v.id('users'),
})
  .index('by_designId', ['designId'])
  .index('by_userId_and_designId', ['userId', 'designId']);
