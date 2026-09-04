import type { Doc } from '../../_generated/dataModel';
import type { QueryCtx } from '../../_generated/server';
import type { RoomFlythroughListItem } from '../validators/roomFlythrough';
import { canRetryFlythroughSaving } from './canRetryFlythroughSaving';

/** Builds the UI response with a storage URL and saving-retry availability. */
export async function toFlythroughListItem(
  ctx: QueryCtx,
  flythrough: Doc<'roomFlythroughs'>,
): Promise<RoomFlythroughListItem> {
  return {
    _id: flythrough._id,
    _creationTime: flythrough._creationTime,
    designId: flythrough.designId,
    status: flythrough.status,
    cameraPath: flythrough.cameraPath,
    duration: flythrough.duration,
    resolution: flythrough.resolution,
    videoUrl: flythrough.videoStorageId
      ? await ctx.storage.getUrl(flythrough.videoStorageId)
      : null,
    videoMediaType: flythrough.videoMediaType ?? null,
    errorMessage: flythrough.errorMessage ?? null,
    canRetrySaving: canRetryFlythroughSaving(flythrough),
    isSavingRetry: flythrough.savingRetryStartedAt !== undefined,
    updatedAt: flythrough.updatedAt,
  };
}
