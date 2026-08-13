import { v } from 'convex/values';

import { boundedText } from '../../../shared/boundedText';
import { internalMutation } from '../../_generated/server';
import { saveDesignForUser } from '../../designs/mutations/saveDesignResult';

export const complete = internalMutation({
  args: {
    designJobId: v.id('designJobs'),
  },
  returns: v.id('designs'),
  handler: async (ctx, args) => {
    const job = await ctx.db.get('designJobs', args.designJobId);

    if (!job) {
      throw new Error('The design job was not found');
    }

    if (job.status === 'completed' && job.resultDesignId) {
      return job.resultDesignId;
    }

    if (
      (job.status !== 'queued' && job.status !== 'running') ||
      !job.verifiedProducts ||
      !job.plan ||
      !job.render
    ) {
      throw new Error('The design job is not ready to complete');
    }

    const placementByProductId = new Map(
      job.plan.productPlacements.map((placement) => [
        placement.productId,
        placement,
      ]),
    );
    const usedProductIds = new Set(job.render.productIds);
    const verifiedAt = Date.now();
    const products = job.verifiedProducts.products.flatMap((product) => {
      const placement = placementByProductId.get(product.id);

      if (
        !usedProductIds.has(product.id) ||
        !placement ||
        product.availability === 'unavailable'
      ) {
        return [];
      }

      return [
        {
          temporaryId: product.id,
          category: boundedText(product.category, 200),
          name: boundedText(product.name, 500),
          retailer: boundedText(product.retailer, 200),
          price: product.price,
          currency: product.currency as 'NZD' | 'USD' | 'GBP' | 'EUR',
          canonicalUrl: product.url,
          imageUrl: product.imageUrl ?? undefined,
          dimensions: product.dimensions
            ? boundedText(product.dimensions, 500)
            : undefined,
          availability: product.availability,
          lastVerifiedAt: verifiedAt,
          placement: boundedText(placement.placement, 1_000),
          purpose: boundedText(placement.purpose, 1_000),
          whyItFits: boundedText(product.whyItFits, 2_000),
        },
      ];
    });

    if (products.length < 1 || products.length !== usedProductIds.size) {
      throw new Error(
        'The completed render did not map to the verified product catalogue',
      );
    }

    const title = boundedText(
      job.styleName ? `${job.styleName} dorm bedroom` : job.plan.concept,
      160,
    );
    const saveResult = await saveDesignForUser(ctx, job.userId, {
      designChatId: job.designChatId,
      designJobId: job._id,
      title,
      concept: boundedText(job.plan.concept, 2_000),
      summary: boundedText(
        `${job.plan.concept.trim()} design using ${products.length} verified catalogue ${products.length === 1 ? 'product' : 'products'}.`,
        4_000,
      ),
      region: job.region,
      styleName: job.styleName,
      finalImageStorageId: job.render.imageStorageId,
      finalImageMediaType: job.render.mediaType,
      imageAlt: boundedText(job.render.alt, 500),
      products,
      warnings: job.render.warnings
        .slice(0, 20)
        .map((warning) => boundedText(warning, 1_000)),
      saveKey: job._id,
    });
    const now = Date.now();

    await ctx.db.patch(job._id, {
      status: 'completed',
      currentStep: 'completed',
      progressLabel: 'Your room design is ready',
      resultDesignId: saveResult.designId,
      updatedAt: now,
      completedAt: now,
    });
    await ctx.db.patch(job.designChatId, {
      title,
      latestJobId: job._id,
      updatedAt: now,
    });

    const user = await ctx.db.get('users', job.userId);

    if (user?.activeDesignJobId === job._id) {
      await ctx.db.patch(user._id, { activeDesignJobId: undefined });
    }

    const existingNotification = await ctx.db
      .query('notifications')
      .withIndex('by_designJobId', (index) => index.eq('designJobId', job._id))
      .unique();

    if (!existingNotification) {
      await ctx.db.insert('notifications', {
        userId: job.userId,
        type: 'designChatCompleted',
        designJobId: job._id,
        designChatId: job.designChatId,
        title: 'Your design chat is ready',
        message: 'Open the chat to see your completed room design.',
        status: 'unread',
        createdAt: now,
      });
    }

    return saveResult.designId;
  },
});
