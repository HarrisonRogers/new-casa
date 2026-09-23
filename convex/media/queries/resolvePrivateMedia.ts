import { v } from 'convex/values';
import { internalQuery } from '../../_generated/server';
import type { Id } from '../../_generated/dataModel';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';
import { privateMediaLocationSchema } from '../../../shared/privateMedia';

/** Only the server-to-server HTTP endpoint may expose a storage location.
 * Route IDs are strings until normalizeId checks the requested table. */
export const resolve = internalQuery({
  args: {
    resource: v.union(
      v.literal('designs'),
      v.literal('jobs'),
      v.literal('flythroughs'),
    ),
    resourceId: v.string(),
    variant: v.union(
      v.literal('original'),
      v.literal('generated'),
      v.literal('video'),
    ),
  },
  returns: v.union(
    v.null(),
    v.object({
      url: v.string(),
      contentType: v.string(),
      size: v.number(),
    }),
  ),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    let storageId: Id<'_storage'> | undefined;
    let rootDesignId: Id<'designs'> | undefined;

    if (args.resource === 'designs') {
      const id = ctx.db.normalizeId('designs', args.resourceId);
      const design = id ? await ctx.db.get('designs', id) : null;
      if (!design || design.userId !== user._id) return null;
      rootDesignId = design.rootDesignId;
      if (args.variant === 'original') storageId = design.originalImageId;
      if (args.variant === 'generated') storageId = design.finalImageStorageId;
    } else if (args.resource === 'jobs' && args.variant === 'original') {
      const id = ctx.db.normalizeId('designJobs', args.resourceId);
      const job = id ? await ctx.db.get('designJobs', id) : null;
      if (!job || job.userId !== user._id) return null;
      rootDesignId = job.refinement?.rootDesignId;
      storageId = job.originalImageStorageId;
    } else if (args.resource === 'flythroughs' && args.variant === 'video') {
      const id = ctx.db.normalizeId('roomFlythroughs', args.resourceId);
      const flythrough = id ? await ctx.db.get('roomFlythroughs', id) : null;
      if (!flythrough || flythrough.userId !== user._id) return null;
      const design = await ctx.db.get('designs', flythrough.designId);
      if (!design || design.userId !== user._id) return null;
      rootDesignId = design.rootDesignId;
      storageId = flythrough.videoStorageId;
    }

    if (!storageId) return null;
    if (rootDesignId) {
      const root = await ctx.db.get('designs', rootDesignId);
      if (!root || root.userId !== user._id) return null;
    }
    const metadata = await ctx.db.system.get('_storage', storageId);
    if (!metadata) return null;
    const url = await ctx.storage.getUrl(storageId);
    if (!url) return null;
    const location = privateMediaLocationSchema.safeParse({
      url,
      contentType: metadata.contentType,
      size: metadata.size,
    });
    if (!location.success) return null;
    const expectedType = args.resource === 'flythroughs' ? 'video/' : 'image/';
    return location.data.contentType.startsWith(expectedType)
      ? location.data
      : null;
  },
});
