import { v } from 'convex/values';

import { mutation } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';

export const toggle = mutation({
  args: {
    designId: v.id('designs'),
  },
  returns: v.object({
    likes: v.number(),
    viewerHasUpvoted: v.boolean(),
  }),
  handler: async (ctx, args) => {
    const viewer = await requireCurrentUser(ctx);
    const design = await ctx.db.get('designs', args.designId);

    if (!design || design.public !== true) {
      throw new Error('Public design not found');
    }

    const existingVote = await ctx.db
      .query('designVotes')
      .withIndex('by_userId_and_designId', (index) =>
        index.eq('userId', viewer._id).eq('designId', design._id),
      )
      .unique();
    const currentLikes = design.likes ?? 0;

    if (existingVote) {
      const likes = Math.max(0, currentLikes - 1);

      await ctx.db.delete('designVotes', existingVote._id);
      await ctx.db.patch('designs', design._id, { likes });

      return { likes, viewerHasUpvoted: false };
    }

    const likes = currentLikes + 1;

    await ctx.db.insert('designVotes', {
      designId: design._id,
      userId: viewer._id,
    });
    await ctx.db.patch('designs', design._id, { likes });

    return { likes, viewerHasUpvoted: true };
  },
});
