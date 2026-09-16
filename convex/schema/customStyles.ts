import { defineTable } from 'convex/server';
import { v } from 'convex/values';
import { designCategoryValidator } from './shared';

const paletteValidator = v.array(
  v.object({
    label: v.string(),
    hex: v.string(),
    role: v.union(
      v.literal('base'),
      v.literal('secondary'),
      v.literal('accent'),
    ),
  }),
);
export const customStyleContentValidator = v.object({
  category: v.optional(designCategoryValidator),
  name: v.string(),
  description: v.string(),
  palette: paletteValidator,
  materials: v.array(v.string()),
  mood: v.string(),
  prompt: v.string(),
});
export const styleSnapshotValidator = customStyleContentValidator.extend({
  revision: v.number(),
});
export const customStyleReferenceFields = {
  customStyleId: v.optional(v.id('customStyles')),
  styleSnapshot: v.optional(styleSnapshotValidator),
};
export const customStyles = defineTable(
  customStyleContentValidator.extend({
    userId: v.id('users'),
    saveKey: v.string(),
    revision: v.number(),
    updatedAt: v.number(),
  }),
)
  .index('by_userId_and_updatedAt', ['userId', 'updatedAt'])
  .index('by_userId_and_saveKey', ['userId', 'saveKey']);
