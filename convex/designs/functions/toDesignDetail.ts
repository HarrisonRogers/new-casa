import type { Doc } from '../../_generated/dataModel';
import type { QueryCtx } from '../../_generated/server';
import { toFlythroughListItem } from '../../roomFlythroughs/functions/toFlythroughListItem';
import { toDesignListItem } from './toDesignListItem';

/** Shared image, comparison and metadata projection after the caller checks ownership. */
export async function toDesignDetail(ctx: QueryCtx, design: Doc<'designs'>) {
  const designJob = await ctx.db
    .query('designJobs')
    .withIndex('by_designId', (index) => index.eq('designId', design._id))
    .unique();

  const savedFlythrough = await ctx.db
    .query('roomFlythroughs')
    .withIndex('by_designId_and_status', (index) =>
      index.eq('designId', design._id).eq('status', 'completed'),
    )
    .order('desc')
    .first();

  return {
    ...(await toDesignListItem(ctx, design)),
    _creationTime: design._creationTime,
    summary: design.summary,
    region: design.region,
    imageMediaType: design.finalImageMediaType,
    budget: designJob?.budget ?? null,
    savedFlythrough: savedFlythrough
      ? await toFlythroughListItem(ctx, savedFlythrough)
      : null,
    warnings: design.warnings,
  };
}
