import { defineTable } from 'convex/server';
import { v } from 'convex/values';

export const roomPhotoUploads = defineTable({
  userId: v.id('users'),
  storageId: v.id('_storage'),
  expiresAt: v.number(),
  designJobId: v.optional(v.id('designJobs')),
}).index('by_storageId', ['storageId']);
