import type { DesignListItem } from '../../../../convex/designs/validators/design';
import type { DesignFlythroughPreview as DesignFlythroughPreviewData } from '../../../../convex/roomFlythroughs/validators/roomFlythrough';
import type { FlythroughCameraPath } from '../roomFlythroughSchema';
import { FlythroughPreview } from './flythroughPreview';
import { RetrySavingButton } from './retrySavingButton';

interface DesignFlythroughPreviewProps {
  design: DesignListItem;
  cameraPath: FlythroughCameraPath;
  isFlythroughRunning: boolean;
  preview?: DesignFlythroughPreviewData;
}

export function DesignFlythroughPreview({
  design,
  cameraPath,
  isFlythroughRunning,
  preview,
}: DesignFlythroughPreviewProps) {
  return (
    <div>
      <FlythroughPreview
        cameraPath={cameraPath}
        designTitle={design.title}
        flythrough={preview?.latestAttempt ?? undefined}
        completedFlythrough={preview?.lastCompleted ?? undefined}
        isLoading={preview === undefined}
        imageAlt={design.imageAlt}
        imageUrl={design.imageUrl!}
      />
      {preview?.latestAttempt?.canRetrySaving ? (
        <RetrySavingButton
          key={preview.latestAttempt._id}
          flythroughId={preview.latestAttempt._id}
          disabled={isFlythroughRunning}
        />
      ) : null}
    </div>
  );
}
