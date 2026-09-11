import { HOUR, RateLimiter } from '@convex-dev/rate-limiter';
import { ConvexError, v } from 'convex/values';
import { components, internal } from '../../_generated/api';
import type { Id } from '../../_generated/dataModel';
import { mutation } from '../../_generated/server';
import { sketchViewpointValidator } from '../../schema/sketchRenders';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';

const limiter = new RateLimiter(components.rateLimiter, {
  sketchRenders: { kind: 'fixed window', rate: 10, period: HOUR },
});

/** Starts or retries a sketch render. Design jobs have their own independent limit. */
export const start = mutation({
  args: {
    request: v.union(
      v.object({
        kind: v.literal('new'),
        originalImageStorageId: v.id('_storage'),
        viewpoint: sketchViewpointValidator,
      }),
      v.object({
        kind: v.literal('retry'),
        sketchRenderId: v.id('sketchRenders'),
      }),
    ),
  },
  returns: v.id('sketchRenders'),
  handler: async (ctx, { request }) => {
    const user = await requireCurrentUser(ctx);
    // Only another sketch blocks this job; never inspect activeDesignJobId.
    for (const status of ['validating', 'rendering'] as const) {
      const active = await ctx.db
        .query('sketchRenders')
        .withIndex('by_userId_and_status', (q) =>
          q.eq('userId', user._id).eq('status', status),
        )
        .first();
      if (active)
        throw new ConvexError('Wait for your current sketch render to finish.');
    }
    const limit = await limiter.limit(ctx, 'sketchRenders', { key: user._id });
    if (!limit.ok)
      throw new ConvexError(
        'You have reached the hourly render limit. Please try again later.',
      );

    let sketchRenderId: Id<'sketchRenders'>;
    let attempt = 1;
    if (request.kind === 'retry') {
      const render = await ctx.db.get('sketchRenders', request.sketchRenderId);
      if (!render || render.userId !== user._id)
        throw new ConvexError('Render not found.');
      if (render.status !== 'failed')
        throw new ConvexError('Only failed renders can be retried.');
      sketchRenderId = render._id;
      attempt = render.attempt + 1;
      await ctx.db.patch('sketchRenders', sketchRenderId, {
        status: 'validating',
        attempt,
        errorMessage: undefined,
        updatedAt: Date.now(),
      });
    } else {
      const upload = await ctx.db
        .query('roomPhotoUploads')
        .withIndex('by_storageId', (q) =>
          q.eq('storageId', request.originalImageStorageId),
        )
        .unique();
      // This checks ownership of this specific upload, not whether a design is running.
      if (
        !upload ||
        upload.userId !== user._id ||
        upload.designJobId ||
        upload.sketchRenderId ||
        upload.expiresAt <= Date.now()
      ) {
        throw new ConvexError('Upload a new sketch before creating a render.');
      }
      sketchRenderId = await ctx.db.insert('sketchRenders', {
        originalImageStorageId: request.originalImageStorageId,
        viewpoint: request.viewpoint,
        userId: user._id,
        status: 'validating',
        attempt,
        updatedAt: Date.now(),
      });
      await ctx.db.patch('roomPhotoUploads', upload._id, { sketchRenderId });
    }
    await ctx.scheduler.runAfter(
      0,
      internal.sketchRenders.actions.generateSketchRender.generate,
      { sketchRenderId, attempt },
    );
    // Recover if an action is interrupted before it can persist a terminal state.
    await ctx.scheduler.runAfter(
      10 * 60 * 1000,
      internal.sketchRenders.mutations.advanceSketchRender.advance,
      {
        sketchRenderId,
        attempt,
        result: {
          status: 'failed',
          errorMessage:
            'This render took too long. Your sketch is saved; please try again.',
        },
      },
    );
    return sketchRenderId;
  },
});
