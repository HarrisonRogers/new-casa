import { start } from '@convex-dev/workflow';
import { ConvexError, v } from 'convex/values';

import { internal } from '../../_generated/api';
import { mutation } from '../../_generated/server';
import { countryValidator } from '../../schema/shared';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';

export const startJob = mutation({
  args: {
    designChatId: v.id('designChats'),
    roomImageId: v.id('roomImages'),
    brief: v.string(),
    region: countryValidator,
    budget: v.number(),
    styleName: v.optional(v.string()),
  },
  returns: v.id('designJobs'),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const brief = args.brief.trim();

    if (
      !brief ||
      brief.length > 4_000 ||
      !Number.isFinite(args.budget) ||
      args.budget <= 0 ||
      args.budget > 1_000_000 ||
      (args.styleName !== undefined &&
        (!args.styleName.trim() || args.styleName.length > 100))
    ) {
      throw new Error('The design request is invalid');
    }

    if (user.activeDesignJobId) {
      const activeJob = await ctx.db.get('designJobs', user.activeDesignJobId);

      if (
        activeJob &&
        (activeJob.status === 'queued' || activeJob.status === 'running')
      ) {
        throw new ConvexError({
          code: 'ACTIVE_DESIGN_JOB',
          designChatId: activeJob.designChatId,
          message: 'Only one room design can run at a time.',
        });
      }
    }

    const [chat, roomImage] = await Promise.all([
      ctx.db.get('designChats', args.designChatId),
      ctx.db.get('roomImages', args.roomImageId),
    ]);

    if (!chat || chat.userId !== user._id) {
      throw new Error('The design chat was not found');
    }

    if (
      !roomImage ||
      roomImage.userId !== user._id ||
      roomImage.designChatId !== chat._id ||
      roomImage.status !== 'pending'
    ) {
      throw new Error('The room image is not available for this design chat');
    }

    const now = Date.now();
    const designJobId = await ctx.db.insert('designJobs', {
      userId: user._id,
      designChatId: chat._id,
      roomImageId: roomImage._id,
      status: 'queued',
      currentStep: 'queued',
      progressLabel: 'Your design is queued',
      brief,
      region: args.region,
      budget: args.budget,
      styleName: args.styleName?.trim(),
      createdAt: now,
      updatedAt: now,
    });

    await ctx.db.patch(roomImage._id, {
      status: 'attached',
      updatedAt: now,
    });
    await ctx.db.patch(user._id, { activeDesignJobId: designJobId });
    await ctx.db.patch(chat._id, {
      latestJobId: designJobId,
      title: args.styleName?.trim() || boundedChatTitle(brief),
      updatedAt: now,
    });

    const workflowId = await start(
      ctx,
      internal.designJobs.workflows.runDesignJob.run,
      { designJobId },
      {
        onComplete:
          internal.designJobs.functions.handleDesignJobComplete.handle,
        context: { designJobId },
      },
    );

    await ctx.db.patch(designJobId, { workflowId });
    return designJobId;
  },
});

function boundedChatTitle(brief: string) {
  return brief.length <= 60 ? brief : `${brief.slice(0, 57).trimEnd()}…`;
}
