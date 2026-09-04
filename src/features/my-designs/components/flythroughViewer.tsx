import { useState } from 'react';
import { Download, Play, X } from 'lucide-react';
import { Dialog } from 'radix-ui';

import type { DesignListItem } from '../../../../convex/designs/validators/design';
import type { RoomFlythroughListItem } from '../../../../convex/roomFlythroughs/validators/roomFlythrough';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface FlythroughViewerProps {
  design: DesignListItem;
  flythrough: RoomFlythroughListItem;
}

export function FlythroughViewer({
  design,
  flythrough,
}: FlythroughViewerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [hasPlaybackError, setHasPlaybackError] = useState(false);
  const slug = design.title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const extension = flythrough.videoMediaType === 'video/webm' ? 'webm' : 'mp4';

  if (!flythrough.videoUrl) return null;

  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);
        setHasPlaybackError(false);
      }}
    >
      <Dialog.Trigger
        className={cn(buttonVariants(), 'rounded-full')}
        aria-label={`View flythrough for ${design.title}`}
      >
        <Play />
        View flythrough
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-6xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-border bg-card p-4 shadow-2xl focus:outline-none sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="font-heading text-xl font-semibold sm:text-2xl">
                {design.title}
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                Saved flythrough · {flythrough.duration} seconds ·{' '}
                {flythrough.resolution} · no audio
              </Dialog.Description>
            </div>
            <Dialog.Close
              className={cn(
                buttonVariants({ variant: 'ghost', size: 'icon' }),
                'shrink-0 rounded-full',
              )}
              aria-label="Close flythrough"
            >
              <X />
            </Dialog.Close>
          </div>
          {isOpen ? (
            <video
              key={flythrough._id}
              aria-label={`Flythrough of ${design.title}`}
              autoPlay
              className="mt-5 aspect-video max-h-[65dvh] w-full rounded-xl bg-black object-contain"
              controls
              loop
              muted
              playsInline
              poster={design.imageUrl ?? undefined}
              src={flythrough.videoUrl}
              onError={() => setHasPlaybackError(true)}
            />
          ) : null}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p
              className="text-xs text-muted-foreground"
              role={hasPlaybackError ? 'alert' : undefined}
            >
              {hasPlaybackError
                ? 'The video could not be played. Try downloading it or reopening the viewer.'
                : 'Use the player controls to pause, seek, or watch fullscreen.'}
            </p>
            <a
              className={cn(
                buttonVariants({ variant: 'outline' }),
                'rounded-full',
              )}
              href={flythrough.videoUrl}
              download={`${slug || 'room-design'}-flythrough.${extension}`}
            >
              <Download />
              Download flythrough
            </a>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
