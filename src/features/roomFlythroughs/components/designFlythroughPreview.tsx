import { Tabs as BaseTabs } from '@base-ui/react/tabs';
import type { DesignListItem } from '../../../../convex/designs/validators/design';
import type { DesignFlythroughPreview as DesignFlythroughPreviewData } from '../../../../convex/roomFlythroughs/validators/roomFlythrough';
import type { FlythroughCameraPath } from '../roomFlythroughSchema';
import { FlythroughPreview } from './flythroughPreview';
import { RetrySavingButton } from './retrySavingButton';
import { LoaderCircle } from 'lucide-react';
import { ButtonLink } from '@/components/ui/link';
import {
  Tabs,
  TabsList,
  TabsTab,
} from '@/components/animate-ui/components/base/tabs';

const cameraPaths = [
  { value: 'glideForward', label: 'Glide forward' },
  { value: 'revealLeft', label: 'Reveal left' },
  { value: 'revealRight', label: 'Reveal right' },
] satisfies Array<{ value: FlythroughCameraPath; label: string }>;

interface DesignFlythroughPreviewProps {
  design: DesignListItem;
  cameraPath: FlythroughCameraPath;
  isFlythroughRunning: boolean;
  onCameraPathChange: (cameraPath: FlythroughCameraPath) => void;
  preview?: DesignFlythroughPreviewData;
}

export function DesignFlythroughPreview({
  design,
  cameraPath,
  isFlythroughRunning,
  onCameraPathChange,
  preview,
}: DesignFlythroughPreviewProps) {
  const latestAttempt = preview?.latestAttempt;
  const hasVideo = Boolean(preview?.lastCompleted?.videoUrl);

  return (
    <div>
      <Tabs
        className="gap-4"
        value={cameraPath}
        onValueChange={(value) => {
          const selectedPath = cameraPaths.find((path) => path.value === value);
          if (selectedPath) onCameraPathChange(selectedPath.value);
        }}
      >
        <TabsList
          aria-label="Choose a camera path"
          className="h-auto w-full gap-1 rounded-xl border p-1 sm:w-fit"
          highlightClassName="rounded-lg"
        >
          {cameraPaths.map((path) => (
            <TabsTab
              key={path.value}
              value={path.value}
              className="h-8 rounded-lg px-3 text-xs"
            >
              {path.label}
            </TabsTab>
          ))}
        </TabsList>
        {cameraPaths.map((path) => (
          <BaseTabs.Panel
            key={path.value}
            value={path.value}
            className="outline-none"
          >
            <FlythroughPreview
              cameraPath={path.value}
              imageAlt={design.imageAlt}
              imageUrl={design.imageUrl!}
            />
          </BaseTabs.Panel>
        ))}
      </Tabs>
      {latestAttempt?.status === 'running' ? (
        <p
          className="mt-3 flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-xs leading-5"
          role="status"
        >
          <LoaderCircle className="size-4 shrink-0 animate-spin" />
          {latestAttempt.isSavingRetry
            ? 'Saving your existing flythrough.'
            : 'Creating your flythrough. This can take a few minutes.'}{' '}
          You can leave this page and find it in My Designs when it is ready.
        </p>
      ) : latestAttempt?.status === 'failed' ? (
        <p
          className="mt-3 rounded-xl border border-destructive/25 bg-destructive/6 px-4 py-3 text-xs leading-5 text-destructive"
          role="status"
        >
          {latestAttempt.errorMessage ??
            'This flythrough could not be completed. Please try again.'}
        </p>
      ) : null}
      {hasVideo ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3">
          <p className="text-xs leading-5 text-muted-foreground" role="status">
            Your flythrough is saved with this design in My Designs.
          </p>
          <ButtonLink
            className="rounded-full"
            size="sm"
            to="/dashboard/my-designs"
          >
            Go to My Designs
          </ButtonLink>
        </div>
      ) : null}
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
