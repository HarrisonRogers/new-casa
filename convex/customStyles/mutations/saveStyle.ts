import { ConvexError, v } from 'convex/values';
import { z } from 'zod';
import { customStyleSchema } from '../../../shared/customStyle';
import { mutation } from '../../_generated/server';
import { customStyleContentValidator } from '../../schema/customStyles';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';

/** The browser retains one save key per draft. Concurrent submits and network
 * retries resolve to the same record in this transaction; analysis saves nothing. */
export const save = mutation({
  args: { content: customStyleContentValidator, saveKey: v.string() },
  returns: v.id('customStyles'),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const content = customStyleSchema.parse(args.content);
    const saveKey = z.string().uuid().parse(args.saveKey);
    const existing = await ctx.db
      .query('customStyles')
      .withIndex('by_userId_and_saveKey', (q) =>
        q.eq('userId', user._id).eq('saveKey', saveKey),
      )
      .unique();
    if (existing) {
      if (
        JSON.stringify(content) !==
        JSON.stringify(customStyleSchema.parse(existing))
      ) {
        throw new ConvexError(
          'This draft was already saved. Open it in My styles to edit it, or discard this draft to start a new style.',
        );
      }
      return existing._id;
    }
    return await ctx.db.insert('customStyles', {
      ...content,
      userId: user._id,
      saveKey,
      revision: 1,
      updatedAt: Date.now(),
    });
  },
});
