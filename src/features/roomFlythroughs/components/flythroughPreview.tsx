import { Clapperboard, Download, Film, LoaderCircle, Play } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

import type { RoomFlythroughListItem } from '../../../../convex/roomFlythroughs/validators/roomFlythrough';
import { Button } from '@/components/ui/button';
import type { FlythroughCameraPath } from '../roomFlythroughSchema';

interface FlythroughPreviewProps {
  designTitle: string;
  imageAlt: string;
  imageUrl: string;
  cameraPath: FlythroughCameraPath;
  flythrough?: RoomFlythroughListItem;
}

const previewMotion = {
  glideForward: {
    scale: [1.01, 1.13],
    x: ['0%', '0%'],
  },
  revealLeft: {
    scale: [1.04, 1.13],
    x: ['-1%', '3%'],
  },
  revealRight: {
    scale: [1.04, 1.13],
    x: ['1%', '-3%'],
  },
} satisfies Record<FlythroughCameraPath, { scale: number[]; x: string[] }>;

function downloadName(
  title: string,
  mediaType: RoomFlythroughListItem['videoMediaType'],
) {
  const slug = title
    .trim()
    .toLocaleLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  const extension = mediaType === 'video/webm' ? 'webm' : 'mp4';

  return `${slug || 'room-design'}-flythrough.${extension}`;
}

export function FlythroughPreview({
  designTitle,
  imageAlt,
  imageUrl,
  cameraPath,
  flythrough,
}: FlythroughPreviewProps) {
  const shouldReduceMotion = useReducedMotion();
  const isRunning = flythrough?.status === 'running';
  const hasVideo =
    flythrough?.status === 'completed' && Boolean(flythrough.videoUrl);

  return (
    <section aria-labelledby="flythrough-preview-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Step 2
          </p>
          <h2
            className="mt-1 font-heading text-xl font-semibold"
            id="flythrough-preview-heading"
          >
            Frame the movement
          </h2>
        </div>
        {hasVideo && flythrough.videoUrl ? (
          <Button
            className="rounded-full"
            render={
              <a
                download={downloadName(designTitle, flythrough.videoMediaType)}
                href={flythrough.videoUrl}
              />
            }
            size="sm"
            variant="outline"
          >
            <Download />
            Download
          </Button>
        ) : null}
      </div>

      <div className="relative mt-4 aspect-video overflow-hidden rounded-3xl border border-border bg-neutral-950 shadow-lg">
        {hasVideo && flythrough.videoUrl ? (
          <video
            autoPlay
            className="size-full object-contain"
            controls
            loop
            muted
            playsInline
            poster={imageUrl}
            src={flythrough.videoUrl}
          />
        ) : (
          <motion.img
            key={`${imageUrl}-${cameraPath}`}
            alt={imageAlt}
            animate={shouldReduceMotion ? undefined : previewMotion[cameraPath]}
            className="size-full object-cover"
            src={imageUrl}
            transition={{
              duration: 5,
              ease: [0.22, 1, 0.36, 1],
              repeat: Number.POSITIVE_INFINITY,
              repeatDelay: 0.8,
              repeatType: 'reverse',
            }}
          />
        )}

        {!hasVideo ? (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15" />
        ) : null}

        {!hasVideo && !isRunning ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="flex size-14 items-center justify-center rounded-full border border-white/35 bg-black/35 text-white shadow-lg backdrop-blur-md">
              <Play className="ml-0.5 size-5 fill-current" />
            </span>
          </div>
        ) : null}

        {isRunning ? (
          <div className="absolute inset-0 flex items-center justify-center bg-black/38 px-6 backdrop-blur-[2px]">
            <div className="max-w-sm rounded-2xl border border-white/20 bg-black/55 px-5 py-4 text-center text-white shadow-xl backdrop-blur-xl">
              <LoaderCircle className="mx-auto size-6 animate-spin" />
              <p className="mt-3 font-heading text-lg font-semibold">
                Creating your flythrough
              </p>
              <p className="mt-1 text-xs leading-5 text-white/70">
                Building the new viewpoint while keeping the room consistent.
                This can take a few minutes.
              </p>
            </div>
          </div>
        ) : null}

        <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2 rounded-full border border-white/25 bg-black/40 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-md">
          {hasVideo ? (
            <Film className="size-3" />
          ) : (
            <Clapperboard className="size-3" />
          )}
          {hasVideo ? 'Generated flythrough' : 'Motion preview'}
        </div>

        {!hasVideo ? (
          <div className="pointer-events-none absolute inset-x-4 bottom-4">
            <div className="h-0.5 overflow-hidden rounded-full bg-white/25">
              <motion.div
                animate={
                  shouldReduceMotion ? undefined : { x: ['-100%', '0%'] }
                }
                className="h-full w-full bg-white"
                transition={{
                  duration: 5,
                  ease: 'linear',
                  repeat: Number.POSITIVE_INFINITY,
                  repeatDelay: 0.8,
                  repeatType: 'reverse',
                }}
              />
            </div>
          </div>
        ) : null}
      </div>

      {flythrough?.status === 'failed' ? (
        <p className="mt-3 rounded-xl border border-destructive/25 bg-destructive/6 px-4 py-3 text-xs leading-5 text-destructive">
          {flythrough.errorMessage ??
            'This flythrough could not be completed. Try another camera path.'}
        </p>
      ) : (
        <p className="mt-3 text-xs leading-5 text-muted-foreground">
          The preview shows the direction and pace. The generated shot adds
          realistic depth and parallax from the selected design.
        </p>
      )}
    </section>
  );
}
