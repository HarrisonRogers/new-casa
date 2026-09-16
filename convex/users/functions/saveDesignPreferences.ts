import type { Doc, Id } from '../../_generated/dataModel';
import type { MutationCtx } from '../../_generated/server';

/** Shared by profile editing and job creation. Running inside the caller's
 * mutation keeps preference changes atomic with the operation that saves them. */
export async function saveDesignPreferences(
  ctx: MutationCtx,
  userId: Id<'users'>,
  preferences: Required<
    Pick<Doc<'users'>, 'country' | 'averageRoomBudget' | 'changeFlexibility'>
  >,
) {
  if (
    !Number.isFinite(preferences.averageRoomBudget) ||
    preferences.averageRoomBudget < 100 ||
    preferences.averageRoomBudget > 100_000
  ) {
    throw new Error('Enter a valid average room budget.');
  }

  await ctx.db.patch(userId, { ...preferences, updatedAt: Date.now() });
}
