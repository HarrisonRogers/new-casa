import type { Doc, Id } from '../../_generated/dataModel';
import type { MutationCtx, QueryCtx } from '../../_generated/server';

/** New room generations share one user slot; edits share a slot per root room.
 * The indexed lookup also recovers jobs whose legacy user pointer was overwritten
 * by an edit. Calling this inside the start/retry mutation prevents duplicates. */
export async function findActiveDesignJob(
  ctx: MutationCtx | QueryCtx,
  user: Pick<Doc<'users'>, '_id' | 'activeDesignJobId'>,
  rootDesignId?: Id<'designs'>,
): Promise<Doc<'designJobs'> | null> {
  if (!rootDesignId && user.activeDesignJobId) {
    const activeJob = await ctx.db.get('designJobs', user.activeDesignJobId);

    if (
      activeJob?.userId === user._id &&
      activeJob.status === 'running' &&
      !activeJob.refinement
    ) {
      return activeJob;
    }
  }

  return await ctx.db
    .query('designJobs')
    .withIndex('by_userId_and_refinementRootDesignId_and_status', (index) =>
      index
        .eq('userId', user._id)
        .eq('refinement.rootDesignId', rootDesignId)
        .eq('status', 'running'),
    )
    .first();
}

export async function setActiveDesignJob(
  ctx: MutationCtx,
  userId: Id<'users'>,
  designJobId: Id<'designJobs'>,
) {
  await ctx.db.patch(userId, { activeDesignJobId: designJobId });
}

export async function clearActiveDesignJob(
  ctx: MutationCtx,
  userId: Id<'users'>,
  designJobId: Id<'designJobs'>,
) {
  const user = await ctx.db.get('users', userId);

  if (user?.activeDesignJobId === designJobId) {
    await ctx.db.patch(user._id, { activeDesignJobId: undefined });
  }
}
