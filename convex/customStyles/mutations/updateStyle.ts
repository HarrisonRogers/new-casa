import { ConvexError, v } from 'convex/values';
import { customStyleSchema } from '../../../shared/customStyle';
import { mutation } from '../../_generated/server';
import { customStyleContentValidator } from '../../schema/customStyles';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';
import { requireStyleOwner } from '../functions/requireStyleOwner';

/** Preserve the opened revision to reject concurrent edits, while accepting an
 * identical retry when the original save succeeded but its response was lost. */
export const update = mutation({
  args: {
    styleId: v.id('customStyles'),
    revision: v.number(),
    content: customStyleContentValidator,
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const style = await requireStyleOwner(ctx, user._id, args.styleId);
    const content = customStyleSchema.parse(args.content);
    if (style.revision !== args.revision) {
      // An acknowledgement may have been lost; an identical retry is already saved.
      if (
        JSON.stringify(content) ===
        JSON.stringify(customStyleSchema.parse(style))
      )
        return null;
      throw new ConvexError(
        'This style changed in another window. Close and reopen it before editing.',
      );
    }
    await ctx.db.patch('customStyles', style._id, {
      ...content,
      revision: style.revision + 1,
      updatedAt: Date.now(),
    });
    return null;
  },
});
