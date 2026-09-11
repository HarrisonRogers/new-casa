import { useRef, useState } from 'react';
import { useMutation } from 'convex/react';
import type { FunctionReturnType } from 'convex/server';
import { Box, Camera, LoaderCircle, RotateCcw } from 'lucide-react';
import { api } from '../../../../convex/_generated/api';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogPopup,
  DialogTitle,
  DialogTrigger,
} from '@/components/animate-ui/components/base/dialog';
import { DesignImageComparison } from '@/features/my-designs/components/designImageComparison';

export type SketchRenderItem = FunctionReturnType<
  typeof api.sketchRenders.queries.listCurrentUserSketchRenders.list
>['renders'][number];

export function SketchRenderCard({
  render,
  hasActiveRender,
}: {
  render: SketchRenderItem;
  hasActiveRender: boolean;
}) {
  const retry = useMutation(
    api.sketchRenders.mutations.startSketchRender.start,
  );
  const [isRetrying, setIsRetrying] = useState(false);
  const [retryError, setRetryError] = useState<string>();
  const [initialImage, setInitialImage] = useState<'design' | 'original'>(
    'design',
  );
  const dialogTitleRef = useRef<HTMLHeadingElement>(null);
  const isActive =
    render.status === 'validating' || render.status === 'rendering';
  const title =
    render.viewpoint === 'birdsEye' ? '3D bird’s-eye view' : 'Inside the room';
  const Icon = render.viewpoint === 'birdsEye' ? Box : Camera;

  async function retryRender() {
    setIsRetrying(true);
    setRetryError(undefined);
    try {
      await retry({ request: { kind: 'retry', sketchRenderId: render._id } });
    } catch {
      setRetryError('Could not restart this render. Please try again later.');
    } finally {
      setIsRetrying(false);
    }
  }

  return (
    <Dialog>
      <article className="overflow-hidden rounded-2xl border bg-card">
        <div className="relative flex aspect-3/2 items-center justify-center bg-muted/30">
          {render.renderedImageUrl ? (
            <DialogTrigger
              type="button"
              onClick={() => setInitialImage('design')}
              className="size-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              aria-label={`Compare ${title} render with the original sketch`}
            >
              <img
                src={render.renderedImageUrl}
                alt={`${title} rendered from your sketch`}
                className="size-full object-contain"
              />
            </DialogTrigger>
          ) : (
            <>
              {render.originalImageUrl && (
                <img
                  src={render.originalImageUrl}
                  alt="Original architectural sketch"
                  className="absolute inset-0 size-full object-contain p-4 opacity-25"
                />
              )}
              <div
                role={isActive ? 'status' : undefined}
                className="relative m-4 max-w-sm rounded-xl bg-card/95 p-5 text-center shadow-sm"
              >
                {isActive && (
                  <LoaderCircle className="mx-auto mb-3 size-6 animate-spin text-primary" />
                )}
                <p className="text-sm font-semibold">
                  {render.status === 'validating'
                    ? 'Checking your sketch…'
                    : render.status === 'rendering'
                      ? 'Rendering your space…'
                      : render.status === 'rejected'
                        ? 'Choose a different sketch'
                        : render.status === 'completed'
                          ? 'Render image unavailable'
                          : 'Render could not finish'}
                </p>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                  {isActive
                    ? 'You can leave this page. Your result will be saved here.'
                    : (render.errorMessage ??
                      'The saved image is no longer available.')}
                </p>
              </div>
            </>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t p-4">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Icon className="size-4 text-primary" />
            {title}
          </div>
          <div className="flex items-center gap-3 text-xs">
            {render.originalImageUrl && (
              <DialogTrigger
                type="button"
                className="text-muted-foreground underline underline-offset-4"
                onClick={() => setInitialImage('original')}
              >
                View sketch
              </DialogTrigger>
            )}
            {render.renderedImageUrl && (
              <DialogTrigger
                type="button"
                className="font-medium text-primary underline underline-offset-4"
                onClick={() => setInitialImage('design')}
              >
                Open render
              </DialogTrigger>
            )}
            {render.status === 'failed' && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={isRetrying || hasActiveRender}
                onClick={() => void retryRender()}
              >
                <RotateCcw />
                {isRetrying ? 'Retrying…' : 'Try again'}
              </Button>
            )}
          </div>
        </div>
        {retryError && (
          <p role="alert" className="px-4 pb-4 text-sm text-destructive">
            {retryError}
          </p>
        )}
      </article>
      <DialogPopup
        initialFocus={dialogTitleRef}
        className="max-h-[90svh] overflow-y-auto rounded-2xl p-4 sm:max-w-5xl sm:p-6"
      >
        <div className="space-y-2 pr-8">
          <DialogTitle
            ref={dialogTitleRef}
            tabIndex={-1}
            className="font-heading text-xl outline-none"
          >
            {title}
          </DialogTitle>
          <DialogDescription>
            Switch between your original sketch and the generated render to
            compare the space.
          </DialogDescription>
        </div>
        <DesignImageComparison
          key={initialImage}
          defaultImage={initialImage}
          generatedLabel="Render"
          originalLabel="Original"
          generatedImageUrl={render.renderedImageUrl}
          originalImageUrl={render.originalImageUrl}
          imageAlt={`${title} rendered from your sketch`}
          originalImageAlt="Original uploaded room or house sketch"
        />
      </DialogPopup>
    </Dialog>
  );
}
