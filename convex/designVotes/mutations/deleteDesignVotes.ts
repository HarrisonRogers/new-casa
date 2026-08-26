import { v } from 'convex/values';

import { internal } from '../../_generated/api';
import { internalMutation } from '../../_generated/server';

const deleteBatchSize = 250;

// This removes all voter records for a deleted design. Removing one user's
// upvote is handled directly by toggleDesignVote instead.
export const removeForDesign = internalMutation({
  args: {
    designId: v.id('designs'),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const votes = await ctx.db
      .query('designVotes')
      .withIndex('by_designId', (index) => index.eq('designId', args.designId))
      .take(deleteBatchSize);

    for (const vote of votes) {
      await ctx.db.delete('designVotes', vote._id);
    }

    if (votes.length === deleteBatchSize) {
      await ctx.scheduler.runAfter(
        0,
        internal.designVotes.mutations.deleteDesignVotes.removeForDesign,
        args,
      );
    }

    return null;
  },
});
