import { v } from 'convex/values';
import { changeFlexibilityValidator } from '../../schema/users';

import { resolveStyleSnapshot } from '../../customStyles/functions/resolveStyleSnapshot';
import { validateDesignJobRequest } from '../../../shared/designJobRequest';
import { mutation } from '../../_generated/server';
import { countryValidator, designCategoryValidator } from '../../schema/shared';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';
import { saveDesignPreferences } from '../../users/functions/saveDesignPreferences';
import { scheduleDesignGeneration } from '../functions/scheduleDesignGeneration';
import {
  findActiveDesignJob,
  setActiveDesignJob,
} from '../functions/findActiveDesignJob';

/**
 * Claims the user's verified upload and schedules design generation atomically.
 * Returns an existing active job instead of starting a duplicate.
 */
export const start = mutation({
  args: {
    category: v.optional(designCategoryValidator),
    changeFlexibility: v.optional(changeFlexibilityValidator),
    brief: v.string(),
    region: countryValidator,
    budget: v.number(),
    styleName: v.optional(v.string()),
    customStyleId: v.optional(v.id('customStyles')),
    originalImageStorageId: v.id('_storage'),
  },
  returns: v.id('designJobs'),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const activeJob = await findActiveDesignJob(ctx, user);

    if (activeJob) {
      if (user.activeDesignJobId !== activeJob._id) {
        await setActiveDesignJob(ctx, user._id, activeJob._id);
      }

      // Any unused owned upload will be removed by its scheduled cleanup.
      return activeJob._id;
    }

    validateDesignJobRequest(args);
    const styleSnapshot = await resolveStyleSnapshot(
      ctx,
      user._id,
      args.customStyleId,
    );

    const upload = await ctx.db
      .query('roomPhotoUploads')
      .withIndex('by_storageId', (index) =>
        index.eq('storageId', args.originalImageStorageId),
      )
      .unique();
    if (
      !upload ||
      upload.userId !== user._id ||
      upload.designJobId ||
      upload.expiresAt <= Date.now()
    ) {
      throw new Error('Upload a new space photo before starting this design.');
    }

    const changeFlexibility =
      args.changeFlexibility ?? user.changeFlexibility ?? 'styling-only';
    const now = Date.now();
    const designJobId = await ctx.db.insert('designJobs', {
      userId: user._id,
      status: 'running',
      category: args.category ?? 'interior',
      changeFlexibility,
      brief: args.brief.trim(),
      region: args.region,
      budget: args.budget,
      styleName: styleSnapshot?.name ?? args.styleName?.trim(),
      customStyleId: args.customStyleId,
      styleSnapshot,
      originalImageStorageId: args.originalImageStorageId,
      updatedAt: now,
    });
    // Save defaults only when a new job is actually created. Upload failures and
    // active-job redirects must not change the user's preferences.
    await saveDesignPreferences(ctx, user._id, {
      country: args.region,
      averageRoomBudget: args.budget,
      changeFlexibility,
    });
    await ctx.db.patch('roomPhotoUploads', upload._id, { designJobId });
    await setActiveDesignJob(ctx, user._id, designJobId);
    await scheduleDesignGeneration(ctx, {
      _id: designJobId,
      userId: user._id,
      updatedAt: now,
    });

    return designJobId;
  },
});
