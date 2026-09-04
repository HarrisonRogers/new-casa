import { query } from '../../_generated/server';
import { getUserByTokenIdentifier } from '../../users/functions/getUserByTokenIdentifier';
import { requireUserIdentity } from '../../users/functions/requireUserIdentity';
import { toFlythroughListItem } from '../functions/toFlythroughListItem';
import { currentUserFlythroughsValidator } from '../validators/roomFlythrough';

// Match the designs available in listCurrentUserDesigns.
const maximumDesigns = 50;

/**
 * Loads the signed-in user's active job and latest attempt/success for each of
 * their 50 most recent designs, so switching designs needs no separate query.
 */
export const list = query({
  args: {},
  returns: currentUserFlythroughsValidator,
  handler: async (ctx) => {
    const identity = await requireUserIdentity(ctx);
    const user = await getUserByTokenIdentifier(ctx, identity.tokenIdentifier);

    if (!user) {
      return { activeFlythrough: null, previews: [] };
    }

    const [designs, activeFlythrough] = await Promise.all([
      ctx.db
        .query('designs')
        .withIndex('by_userId_and_updatedAt', (index) =>
          index.eq('userId', user._id),
        )
        .order('desc')
        .take(maximumDesigns),
      ctx.db
        .query('roomFlythroughs')
        .withIndex('by_userId_and_status', (index) =>
          index.eq('userId', user._id).eq('status', 'running'),
        )
        .unique(),
    ]);

    const previews = await Promise.all(
      designs.map(async (design) => {
        const latestAttempt = await ctx.db
          .query('roomFlythroughs')
          .withIndex('by_designId', (index) => index.eq('designId', design._id))
          .order('desc')
          .first();
        const latestItem = latestAttempt
          ? await toFlythroughListItem(ctx, latestAttempt)
          : null;

        // Only look up an older success when there is a newer unfinished attempt.
        if (!latestAttempt || latestAttempt.status === 'completed') {
          return {
            designId: design._id,
            latestAttempt: latestItem,
            lastCompleted: latestItem,
          };
        }

        const lastCompleted = await ctx.db
          .query('roomFlythroughs')
          .withIndex('by_designId_and_status', (index) =>
            index.eq('designId', design._id).eq('status', 'completed'),
          )
          .order('desc')
          .first();

        return {
          designId: design._id,
          latestAttempt: latestItem,
          lastCompleted: lastCompleted
            ? await toFlythroughListItem(ctx, lastCompleted)
            : null,
        };
      }),
    );

    return {
      activeFlythrough: activeFlythrough
        ? await toFlythroughListItem(ctx, activeFlythrough)
        : null,
      previews,
    };
  },
});
