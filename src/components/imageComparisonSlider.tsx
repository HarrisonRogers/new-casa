import { useId } from 'react';
import { ChevronsLeftRight } from 'lucide-react';
import { motion } from 'motion/react';

import { useImageComparison } from '@/hooks/useImageComparison';
import { cn } from '@/lib/utils';

type ComparisonImage = { src: string; alt: string; label: string };

type ImageComparisonSliderProps = {
  before: ComparisonImage;
  after: ComparisonImage;
  className?: string;
};

export function ImageComparisonSlider({
  before,
  after,
  className,
}: ImageComparisonSliderProps) {
  const descriptionId = useId();
  const {
    containerRef,
    clipPath,
    dividerPosition,
    hasInteracted,
    isDragging,
    position,
    reduceMotion,
    handlers,
  } = useImageComparison();

  return (
    <div>
      <div
        ref={containerRef}
        role="slider"
        tabIndex={0}
        aria-label={`Compare ${before.label} and ${after.label}`}
        aria-describedby={descriptionId}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={position}
        aria-valuetext={`${position}% ${before.label}, ${100 - position}% ${after.label}`}
        aria-orientation="horizontal"
        className={cn(
          'group relative isolate aspect-video touch-pan-y overflow-hidden rounded-3xl bg-muted select-none focus-visible:outline-none md:aspect-4/3',
          isDragging ? 'cursor-grabbing' : 'cursor-ew-resize',
          className,
        )}
        {...handlers}
      >
        <img
          src={after.src}
          alt={after.alt}
          width={960}
          height={720}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="pointer-events-none absolute inset-0 size-full object-cover"
        />
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{ clipPath }}
        >
          <img
            src={before.src}
            alt={before.alt}
            width={960}
            height={720}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="size-full object-cover"
          />
        </motion.div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-linear-to-b from-black/25 via-transparent to-black/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 top-4 flex justify-between gap-3 sm:inset-x-5 sm:top-5"
        >
          {[before.label, after.label].map((label, index) => (
            <span
              key={index}
              className="rounded-full border border-white/25 bg-black/30 px-3 py-1.5 text-xs font-medium text-white shadow-sm backdrop-blur-md"
            >
              {label}
            </span>
          ))}
        </div>

        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 bg-white/90 shadow-[0_0_12px_1px_#00000030]"
          style={{ left: dividerPosition }}
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <motion.div
              animate={{ scale: isDragging && !reduceMotion ? 1.16 : 1 }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 380, damping: 16 }
              }
              className="flex size-12 items-center justify-center rounded-full border border-white/80 bg-white/90 text-brand-dark shadow-[0_4px_24px_#00000030] backdrop-blur-md group-focus-visible:ring-2 group-focus-visible:ring-white group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-black/50"
            >
              <ChevronsLeftRight className="size-5" strokeWidth={1.75} />
            </motion.div>
          </div>
        </motion.div>

        <motion.span
          aria-hidden="true"
          animate={{
            opacity: hasInteracted ? 0 : 1,
            y: hasInteracted && !reduceMotion ? 6 : 0,
          }}
          transition={{ duration: reduceMotion ? 0 : 0.25 }}
          className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/20 bg-black/35 px-3.5 py-2 text-xs font-medium text-white backdrop-blur-md"
        >
          Drag to reimagine
        </motion.span>
      </div>
      <p id={descriptionId} className="sr-only">
        Before: {before.alt}. After: {after.alt}. Drag left or right to compare.
        Use the arrow keys to adjust, or Home and End to reveal either image.
      </p>
    </div>
  );
}
