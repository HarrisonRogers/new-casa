import { Clapperboard } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

import type { FlythroughCameraPath } from '../roomFlythroughSchema';

interface FlythroughPreviewProps {
  imageAlt: string;
  imageUrl: string;
  cameraPath: FlythroughCameraPath;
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

export function FlythroughPreview({
  imageAlt,
  imageUrl,
  cameraPath,
}: FlythroughPreviewProps) {
  const shouldReduceMotion = useReducedMotion();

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
      </div>

      <div className="relative mt-4 aspect-video overflow-hidden rounded-3xl border border-border bg-neutral-950 shadow-lg">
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
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15" />

        <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2 rounded-full border border-white/25 bg-black/40 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-md">
          <Clapperboard className="size-3" />
          Motion preview
        </div>

        <div className="pointer-events-none absolute inset-x-4 bottom-4">
          <div className="h-0.5 overflow-hidden rounded-full bg-white/25">
            <motion.div
              animate={shouldReduceMotion ? undefined : { x: ['-100%', '0%'] }}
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
      </div>

      <p className="mt-3 text-xs leading-5 text-muted-foreground">
        This motion preview shows the direction and pace. Your generated
        flythrough will be saved with this design in My Designs.
      </p>
    </section>
  );
}
