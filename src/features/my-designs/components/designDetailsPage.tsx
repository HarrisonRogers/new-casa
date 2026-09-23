import {
  ArrowLeft,
  Clapperboard,
  Download,
  Pencil,
  WandSparkles,
} from 'lucide-react';
import { RefinementPanel } from '@/features/designRefinement/components/refinementPanel';
import { DesignIterationHistory } from '@/features/designRefinement/components/designIterationHistory';
import { useDesignRefinement } from '@/features/designRefinement/useDesignRefinement';
import { cn } from '@/lib/utils';
import { useNavigate } from '@tanstack/react-router';

import type { Id } from '../../../../convex/_generated/dataModel';
import type { DesignDetail } from '../../../../convex/designs/validators/design';
import { Button } from '@/components/ui/button';
import { ButtonLink } from '@/components/ui/link';
import { useFileDownload } from '@/hooks/useFileDownload';
import { getImageDownloadFilename } from '@/lib/imageFile';
import { DesignImageComparison } from './designImageComparison';
import { DesignActionsMenu } from './designActionsMenu';
import { DesignDetailsSummary } from './designDetailsSummary';
import { FlythroughViewer } from './flythroughViewer';

interface DesignDetailsPageProps {
  design: DesignDetail | null;
  originalDesign: DesignDetail | null;
  imageError?: string;
  onSelectVersion: (designId: Id<'designs'>) => void;
  onRefinementComplete: () => void;
  isSelectingVersion: boolean;
}

function DesignNotFound() {
  return (
    <main className="flex min-h-0 flex-1 items-center justify-center px-6 py-10">
      <div className="max-w-md text-center">
        <WandSparkles className="mx-auto size-9 text-muted-foreground" />
        <h1 className="mt-4 font-heading text-2xl font-semibold">
          Design not found
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          This design does not exist or is not available to your account.
        </p>
        <ButtonLink className="mt-6 rounded-full" to="/dashboard/my-designs">
          <ArrowLeft />
          Back to my designs
        </ButtonLink>
      </div>
    </main>
  );
}

function SavedDesignDetails({
  design,
  originalDesign,
  imageError,
  onSelectVersion,
  onRefinementComplete,
  isSelectingVersion,
}: Omit<DesignDetailsPageProps, 'design' | 'originalDesign'> & {
  design: DesignDetail;
  originalDesign: DesignDetail;
}) {
  const navigate = useNavigate();
  const { isDownloading, startDownload } = useFileDownload();
  const editor = useDesignRefinement(
    design,
    onRefinementComplete,
    isSelectingVersion,
  );

  return (
    <main className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-[104rem] flex-col gap-7 px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ButtonLink
            className="rounded-full"
            size="sm"
            to="/dashboard/my-designs"
            variant="ghost"
          >
            <ArrowLeft />
            All designs
          </ButtonLink>
          <div className="flex flex-wrap items-center justify-end gap-2">
            {design.savedFlythrough?.videoUrl ? (
              <FlythroughViewer
                design={design}
                flythrough={design.savedFlythrough}
              />
            ) : null}
            {design.imageUrl ? (
              <>
                <ButtonLink
                  className="rounded-full"
                  search={{ design: design._id }}
                  to="/dashboard/room-flythroughs"
                  variant={
                    design.savedFlythrough?.videoUrl ? 'outline' : 'default'
                  }
                >
                  <Clapperboard />
                  Create flythrough
                </ButtonLink>
                <Button
                  className="rounded-full"
                  disabled={isDownloading}
                  aria-busy={isDownloading}
                  onClick={() => {
                    if (!design.imageUrl) return;
                    void startDownload(
                      design.imageUrl,
                      getImageDownloadFilename(
                        design.title,
                        design.imageMediaType,
                      ),
                    );
                  }}
                  variant="outline"
                >
                  <Download />
                  {isDownloading ? 'Downloading…' : 'Download design'}
                </Button>
              </>
            ) : null}
          </div>
        </div>

        <header className="max-w-4xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-text">
            {design.styleName ?? 'Personal design'}
          </p>
          <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
            {design.title}
          </h1>
        </header>

        <div className="grid min-w-0 items-start gap-x-6 gap-y-4 md:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,2fr)_minmax(20rem,0.8fr)]">
          <div className="grid min-w-0 gap-4">
            <DesignImageComparison
              actions={
                <div className="flex items-center gap-2">
                  <Button
                    className="rounded-full border-white/40 bg-background/90 shadow-md backdrop-blur-sm hover:bg-background"
                    variant="outline"
                    disabled={!design.imageUrl || isSelectingVersion}
                    aria-expanded={editor.isOpen}
                    onClick={() => editor.setIsOpen(!editor.isOpen)}
                  >
                    <Pencil className="size-4" />
                    Edit style
                  </Button>
                  <DesignActionsMenu
                    designId={design._id}
                    designTitle={design.title}
                    imageUrl={design.imageUrl}
                    imageMediaType={design.imageMediaType}
                    onDeleted={() => {
                      void navigate({
                        to: '/dashboard/my-designs',
                        replace: true,
                      });
                    }}
                  />
                </div>
              }
              isGenerating={editor.isRunning}
              isSelectingVersion={isSelectingVersion}
              generatedImageUrl={design.imageUrl}
              imageAlt={design.imageAlt}
              originalImageUrl={originalDesign.originalImageUrl}
            />

            {imageError && (
              <p className="text-sm text-destructive" role="alert">
                {imageError}
              </p>
            )}
            <DesignIterationHistory
              originalDesign={originalDesign}
              selectedDesignId={design._id}
              onSelectVersion={onSelectVersion}
            />

            <p className="mt-3 max-w-4xl text-sm leading-7 text-muted-foreground sm:text-base">
              {design.summary}
            </p>

            <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
              <div className="flex items-center gap-2 text-primary-text">
                <WandSparkles className="size-4" />
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em]">
                  Your design brief
                </h2>
              </div>
              <p className="mt-3 text-sm leading-7 text-card-foreground">
                {design.concept}
              </p>
            </section>
          </div>

          <aside className="mt-2 min-w-0 space-y-5 md:mt-0">
            <RefinementPanel design={design} editor={editor} />
            <div className={cn('space-y-5', editor.isOpen && 'md:hidden')}>
              <DesignDetailsSummary design={design} />
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export function DesignDetailsPage({
  design,
  originalDesign,
  ...props
}: DesignDetailsPageProps) {
  return design && originalDesign ? (
    <SavedDesignDetails
      key={originalDesign._id}
      design={design}
      originalDesign={originalDesign}
      {...props}
    />
  ) : (
    <DesignNotFound />
  );
}
