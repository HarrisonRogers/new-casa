import type { Doc } from '../../_generated/dataModel';

/** Checks whether a failed job has a saved file or Gateway reference to recover. */
export function canRetryFlythroughSaving(flythrough: Doc<'roomFlythroughs'>) {
  return (
    flythrough.status === 'failed' &&
    Boolean(
      (flythrough.videoStorageId && flythrough.videoMediaType) ||
      (flythrough.gatewayOperationJson &&
        flythrough.gatewayModel &&
        !flythrough.gatewayGenerationFailed),
    )
  );
}
