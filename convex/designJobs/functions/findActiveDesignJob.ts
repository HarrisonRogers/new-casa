import type { Doc, Id } from '../../_generated/dataModel';
import type { MutationCtx, QueryCtx } from '../../_generated/server';

export async function findActiveDesignJob(
  ctx: MutationCtx | QueryCtx,
  user: Pick<Doc<'users'>, '_id' | 'activeDesignJobId'>,
): Promise<Doc<'designJobs'> | null> {
  if (user.activeDesignJobId) {
    const activeJob = await ctx.db.get('designJobs', user.activeDesignJobId);

    if (activeJob?.userId === user._id && activeJob.status === 'running') {
      return activeJob;
    }
  }

  return await ctx.db
    .query('designJobs')
    .withIndex('by_userId_and_status', (index) =>
      index.eq('userId', user._id).eq('status', 'running'),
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
