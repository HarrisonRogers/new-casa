import { defineTable } from 'convex/server';
import { v } from 'convex/values';

export const users = defineTable({
  tokenIdentifier: v.string(),
  clerkUserId: v.string(),
  name: v.optional(v.string()),
  email: v.optional(v.string()),
  imageUrl: v.optional(v.string()),
  createdAt: v.number(),
  updatedAt: v.number(),
}).index('by_tokenIdentifier', ['tokenIdentifier']);
