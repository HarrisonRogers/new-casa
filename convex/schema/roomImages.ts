import { defineTable } from 'convex/server';
import { v } from 'convex/values';

import { imageMediaTypeValidator } from './shared';

export const roomImageStatusValidator = v.union(
  v.literal('pending'),
  v.literal('attached'),
);

export const roomImages = defineTable({
  userId: v.id('users'),
  designChatId: v.id('designChats'),
  storageId: v.id('_storage'),
  mediaType: imageMediaTypeValidator,
  byteSize: v.number(),
  status: roomImageStatusValidator,
  createdAt: v.number(),
  updatedAt: v.number(),
})
  .index('by_userId_and_status', ['userId', 'status'])
  .index('by_designChatId', ['designChatId'])
  .index('by_storageId', ['storageId']);
