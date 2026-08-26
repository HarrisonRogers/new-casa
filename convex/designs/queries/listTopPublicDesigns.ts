import { v } from 'convex/values';

import { query } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';
import { formatShowcaseDesign } from '../functions/formatShowcaseDesign';
import { showcaseDesignValidator } from '../validators/design';

const maximumDesigns = 6;

export const list = query({
  args: {},
  returns: v.array(showcaseDesignValidator),
  handler: async (ctx) => {
    const viewer = await requireCurrentUser(ctx);
    const designs = await ctx.db
      .query('designs')
      .withIndex('by_public_and_likes', (index) => index.eq('public', true))
      .order('desc')
      .take(maximumDesigns);

    return await Promise.all(
      designs.map((design) => formatShowcaseDesign(ctx, design, viewer._id)),
    );
  },
});
