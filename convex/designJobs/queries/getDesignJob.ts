import { v } from 'convex/values';

import { query } from '../../_generated/server';
import { requireCurrentUser } from '../../users/functions/requireCurrentUser';
import { designJobViewValidator } from '../validators/designJobView';
import { getConversationJobId } from '../functions/getConversationJobId';
import { privateMediaUrl } from '../../../shared/privateMedia';

export const get = query({
  args: {
    designJobId: v.string(),
  },
  returns: v.union(designJobViewValidator, v.null()),
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const designJobId = ctx.db.normalizeId('designJobs', args.designJobId);

    if (!designJobId) {
      return null;
    }

    const job = await ctx.db.get('designJobs', designJobId);

    if (!job || job.userId !== user._id) {
      return null;
    }

    const design = job.designId
      ? await ctx.db.get('designs', job.designId)
      : null;

    return {
      _id: job._id,
      conversationId: await getConversationJobId(ctx, job),
      _creationTime: job._creationTime,
      status: job.status,
      customStyleId: job.customStyleId,
      styleSnapshot: job.styleSnapshot,
      failureCode: job.failureCode,
      errorMessage: job.errorMessage,
      originalImageUrl: privateMediaUrl({
        resource: 'jobs',
        resourceId: job._id,
        variant: 'original',
      }),
      design:
        design?.userId === user._id
          ? {
              _id: design._id,
              title: design.title,
              summary: design.summary,
              imageUrl: privateMediaUrl({
                resource: 'designs',
                resourceId: design._id,
                variant: 'generated',
              }),
              imageMediaType: design.finalImageMediaType,
              imageAlt: design.imageAlt,
            }
          : null,
    };
  },
});
