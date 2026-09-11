import { v } from 'convex/values';
import { env, query } from '../../_generated/server';
import schema from '../../schema';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';

export const list = query({
  args: {},
  returns: v.object({
    uploadUrl: v.string(),
    renders: v.array(
      schema.doc('sketchRenders').extend({
        originalImageUrl: v.union(v.string(), v.null()),
        renderedImageUrl: v.union(v.string(), v.null()),
      }),
    ),
  }),
  handler: async (ctx) => {
    const user = await requireCurrentUser(ctx);
    const renders = await ctx.db
      .query('sketchRenders')
      .withIndex('by_userId', (q) => q.eq('userId', user._id))
      .order('desc')
      .take(30);
    const rendersWithUrls = await Promise.all(
      renders.map(async (render) => ({
        ...render,
        originalImageUrl: await ctx.storage.getUrl(
          render.originalImageStorageId,
        ),
        renderedImageUrl: render.renderedImageStorageId
          ? await ctx.storage.getUrl(render.renderedImageStorageId)
          : null,
      })),
    );
    return {
      uploadUrl: `${env.CONVEX_SITE_URL}/room-photo`,
      renders: rendersWithUrls,
    };
  },
});
