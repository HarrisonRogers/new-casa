import type { Doc } from '../../_generated/dataModel';
import type { RoomFlythroughListItem } from '../validators/roomFlythrough';
import { canRetryFlythroughSaving } from './canRetryFlythroughSaving';
import { privateMediaUrl } from '../../../shared/privateMedia';

/** Builds the UI response with an authenticated media URL and retry availability. */
export function toFlythroughListItem(
  flythrough: Doc<'roomFlythroughs'>,
): RoomFlythroughListItem {
  return {
    _id: flythrough._id,
    _creationTime: flythrough._creationTime,
    designId: flythrough.designId,
    status: flythrough.status,
    cameraPath: flythrough.cameraPath,
    duration: flythrough.duration,
    resolution: flythrough.resolution,
    videoUrl: flythrough.videoStorageId
      ? privateMediaUrl({
          resource: 'flythroughs',
          resourceId: flythrough._id,
          variant: 'video',
        })
      : null,
    videoMediaType: flythrough.videoMediaType ?? null,
    errorMessage: flythrough.errorMessage ?? null,
    canRetrySaving: canRetryFlythroughSaving(flythrough),
    isSavingRetry: flythrough.savingRetryStartedAt !== undefined,
    updatedAt: flythrough.updatedAt,
  };
}
