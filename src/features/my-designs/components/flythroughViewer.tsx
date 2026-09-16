import { useRef, useState } from 'react';
import { Download, Play, X } from 'lucide-react';
import {
  Dialog,
  DialogTrigger,
  DialogPopup,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from '@/components/animate-ui/components/base/dialog';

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
  const video = useRef<HTMLVideoElement>(null);
  const [hasPlaybackError, setHasPlaybackError] = useState(false);
  const slug = design.title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const extension = flythrough.videoMediaType === 'video/webm' ? 'webm' : 'mp4';

  if (!flythrough.videoUrl) return null;

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) video.current?.pause();
        else void video.current?.play().catch(() => {});
        setIsOpen(open);
        setHasPlaybackError(false);
      }}
    >
      <DialogTrigger
        className={cn(buttonVariants(), 'rounded-full')}
        aria-label={`View flythrough for ${design.title}`}
      >
        <Play />
        View flythrough
      </DialogTrigger>
      <DialogPopup
        showCloseButton={false}
        className="block max-h-[90dvh] w-[calc(100%-2rem)] max-w-6xl overflow-y-auto rounded-2xl border-border bg-card p-4 shadow-2xl focus:outline-none sm:max-w-6xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <DialogTitle className="font-heading text-xl font-semibold sm:text-2xl">
              {design.title}
            </DialogTitle>
            <DialogDescription className="mt-1 text-sm text-muted-foreground">
              Saved flythrough · {flythrough.duration} seconds ·{' '}
              {flythrough.resolution} · no audio
            </DialogDescription>
          </div>
          <DialogClose
            className={cn(
              buttonVariants({ variant: 'ghost', size: 'icon' }),
              'shrink-0 rounded-full',
            )}
            aria-label="Close flythrough"
          >
            <X />
          </DialogClose>
        </div>
        <video
          ref={video}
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
            download={`${slug || 'space-design'}-flythrough.${extension}`}
          >
            <Download />
            Download flythrough
          </a>
        </div>
      </DialogPopup>
    </Dialog>
  );
}
