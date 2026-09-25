import { defineTable } from 'convex/server';
import { v } from 'convex/values';

import { countryValidator } from './shared';
import { changeFlexibilities } from '../../shared/changeFlexibility';

export { countryValidator } from './shared';

export const userRoleValidator = v.union(v.literal('admin'), v.literal('user'));

export const changeFlexibilityValidator = v.union(
  ...changeFlexibilities.map((value) => v.literal(value)),
);

export const users = defineTable({
  tokenIdentifier: v.string(),
  clerkUserId: v.string(),
  // Optional for existing accounts; missing roles have no admin access.
  role: v.optional(userRoleValidator),
  name: v.optional(v.string()),
  email: v.optional(v.string()),
  imageUrl: v.optional(v.string()),
  country: v.optional(countryValidator),
  averageRoomBudget: v.optional(v.number()),
  changeFlexibility: v.optional(changeFlexibilityValidator),
  activeDesignJobId: v.optional(v.id('designJobs')),
  onboardingCompletedAt: v.optional(v.number()),
  updatedAt: v.number(),
}).index('by_tokenIdentifier', ['tokenIdentifier']);
