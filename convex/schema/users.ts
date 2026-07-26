import { defineTable } from 'convex/server';
import { v } from 'convex/values';

export const countryValidator = v.union(
  v.literal('New Zealand'),
  v.literal('United States'),
  v.literal('England'),
  v.literal('France'),
);

export const changeFlexibilityValidator = v.union(
  v.literal('styling-only'),
  v.literal('renter-friendly'),
  v.literal('full-freedom'),
);

export const users = defineTable({
  tokenIdentifier: v.string(),
  clerkUserId: v.string(),
  name: v.optional(v.string()),
  email: v.optional(v.string()),
  imageUrl: v.optional(v.string()),
  country: v.optional(countryValidator),
  averageRoomBudget: v.optional(v.number()),
  // Kept temporarily so existing profiles with the previous range still validate.
  budgetMin: v.optional(v.number()),
  budgetMax: v.optional(v.number()),
  changeFlexibility: v.optional(changeFlexibilityValidator),
  onboardingCompletedAt: v.optional(v.number()),
  updatedAt: v.number(),
}).index('by_tokenIdentifier', ['tokenIdentifier']);
