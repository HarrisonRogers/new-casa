import { v } from 'convex/values';

import { query } from '../../_generated/server';
import { getUserByTokenIdentifier } from '../../users/functions/getUserByTokenIdentifier';
import { requireUserIdentity } from '../../users/functions/requireUserIdentity';
import { getDesignConversationId } from '../functions/getDesignConversationId';
import { sidebarDesignListItemValidator } from '../validators/design';

/** Running edits lead the sidebar, including rooms outside the recent window.
 * Completed edits retain their activity order and unread marker on the root room,
 * independently of the library's order and the selected iteration. */
export const list = query({
  args: {},
  returns: v.array(sidebarDesignListItemValidator),
  handler: async (ctx) => {
    const identity = await requireUserIdentity(ctx);
    const user = await getUserByTokenIdentifier(ctx, identity.tokenIdentifier);
    if (!user) return [];

    const [recentDesigns, runningJobs] = await Promise.all([
      ctx.db
        .query('designs')
        .withIndex('by_userId_and_rootDesignId_and_sidebarActivityAt', (q) =>
          q.eq('userId', user._id).eq('rootDesignId', undefined),
        )
        .order('desc')
        .take(10),
      ctx.db
        .query('designJobs')
        .withIndex('by_userId_and_status', (q) =>
          q.eq('userId', user._id).eq('status', 'running'),
        )
        .take(50),
    ]);
    const edits = runningJobs
      .flatMap((job) =>
        job.refinement
          ? [
              {
                rootDesignId: job.refinement.rootDesignId,
                updatedAt: job.updatedAt,
              },
            ]
          : [],
      )
      .sort((a, b) => b.updatedAt - a.updatedAt);
    const activeDesigns = await Promise.all(
      edits.map((edit) => ctx.db.get('designs', edit.rootDesignId)),
    );
    const activeIds = new Set(edits.map((edit) => edit.rootDesignId));
    const designs = new Map(
      [...activeDesigns, ...recentDesigns].flatMap((design) =>
        design && design.userId === user._id
          ? [[design._id, design] as const]
          : [],
      ),
    );

    return await Promise.all(
      [...designs.values()].slice(0, 10).map(async (design) => ({
        _id: design._id,
        title: design.title,
        conversationId: await getDesignConversationId(ctx, design),
        isRefining: activeIds.has(design._id),
        hasUnseenRefinement: Boolean(design.unseenRefinementId),
      })),
    );
  },
});
