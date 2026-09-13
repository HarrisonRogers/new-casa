import { v } from 'convex/values';

import { query } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';
import { designDetailValidator } from '../validators/design';
import { toDesignDetail } from '../functions/toDesignDetail';

export const get = query({
  args: {
    designId: v.string(),
  },
  returns: v.union(designDetailValidator, v.null()),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const designId = ctx.db.normalizeId('designs', args.designId);

    if (!designId) {
      return null;
    }

    const design = await ctx.db.get('designs', designId);

    if (!design || design.userId !== user._id) {
      return null;
    }

    return toDesignDetail(ctx, design);
  },
});
