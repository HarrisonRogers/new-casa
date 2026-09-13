import { v } from 'convex/values';
import { query } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';
import { getDesignConversationId } from '../../designs/functions/getDesignConversationId';
import { getConversationJobId } from '../functions/getConversationJobId';

/** Resolves saved chats and legacy image links to the initial generation.
 * Image selection stays inside the chat and never becomes route identity. */
export const resolve = query({
  args: { chatId: v.string() },
  returns: v.union(
    v.null(),
    v.object({ chatId: v.string(), rootDesignId: v.optional(v.id('designs')) }),
  ),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const jobId = ctx.db.normalizeId('designJobs', args.chatId);
    if (jobId) {
      const job = await ctx.db.get('designJobs', jobId);
      if (!job || job.userId !== user._id) return null;
      const chatId = await getConversationJobId(ctx, job);
      return {
        chatId,
        rootDesignId: job.refinement?.rootDesignId ?? job.designId,
      };
    }
    const designId = ctx.db.normalizeId('designs', args.chatId);
    const design = designId ? await ctx.db.get('designs', designId) : null;
    if (!design || design.userId !== user._id) return null;
    return {
      chatId:
        (await getDesignConversationId(ctx, design)) ??
        design.rootDesignId ??
        design._id,
      rootDesignId: design.rootDesignId ?? design._id,
    };
  },
});
