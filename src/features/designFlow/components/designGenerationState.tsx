import { useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, Clock3, RotateCcw } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

import MagicRings from '@/components/magicRings';
import { Button } from '@/components/ui/button';
import { formatDuration, formatIsoDuration } from '@/lib/formatDate';

const rotatingLoadingMessages = [
  'Reading the room photo and your request…',
  'Keeping the original layout and lighting…',
  'Painting in the new furniture and finishes…',
  'Bringing the redesigned room to life…',
];

interface DesignGenerationStateProps {
  error?: Error;
  isImageReady: boolean;
  secondaryActionLabel?: string;
  startedAt?: number;
  statusText: string;
  onBack?: () => void;
  onRetry?: () => void;
}

export function DesignGenerationState({
  error,
  isImageReady,
  secondaryActionLabel = 'Review details',
  startedAt,
  statusText,
  onBack,
  onRetry,
}: DesignGenerationStateProps) {
  const [messageIndex, setMessageIndex] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const startedAtRef = useRef(startedAt ?? Date.now());
  const loadingMessages = [statusText, ...rotatingLoadingMessages];

  useEffect(() => {
    setMessageIndex(0);
    const interval = window.setInterval(() => {
      setMessageIndex(
        (currentIndex) =>
          (currentIndex + 1) % (rotatingLoadingMessages.length + 1),
      );
    }, 3_400);

    return () => window.clearInterval(interval);
  }, [statusText]);

  useEffect(() => {
    if (error || isImageReady) return;

    startedAtRef.current = startedAt ?? Date.now();
    setElapsedSeconds(
      Math.max(0, Math.floor((Date.now() - startedAtRef.current) / 1_000)),
    );
    const interval = window.setInterval(() => {
      setElapsedSeconds(
        Math.floor((Date.now() - startedAtRef.current) / 1_000),
      );
    }, 1_000);

    return () => window.clearInterval(interval);
  }, [error, isImageReady, startedAt]);

  return (
    <main className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-background px-6 py-10">
      <div className="absolute inset-0">
        <div className="absolute inset-0">
          <MagicRings
            attenuation={8}
            baseRadius={0.12}
            blur={0.25}
            clickBurst
            followMouse
            hoverScale={1.05}
            lineThickness={2.4}
            mouseInfluence={0.08}
            opacity={0.9}
            parallax={0.025}
            radiusStep={0.1}
            ringCount={8}
            scaleRate={0.28}
            speed={1.05}
          />
        </div>
        <div className="pointer-events-none absolute left-1/2 top-1/2 size-[min(90vw,60rem)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/6 blur-3xl" />
      </div>

      <div className="pointer-events-none relative z-10 flex w-full max-w-xl flex-col items-center text-center">
        {error ? (
          <AlertCircle className="size-9 text-destructive" />
        ) : (
          <div className="px-6">
            <p className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Creating your room
            </p>
            <p
              aria-live="polite"
              className="relative mt-3 min-h-12 text-sm leading-6 text-muted-foreground sm:text-base"
              role="status"
            >
              <AnimatePresence initial={false} mode="wait">
                <motion.span
                  key={`${statusText}-${messageIndex}`}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute inset-x-0 top-0"
                  exit={{ opacity: 0, y: -8 }}
                  initial={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                >
                  {loadingMessages[messageIndex]}
                </motion.span>
              </AnimatePresence>
            </p>
            {!isImageReady ? (
              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/55 px-3 py-1.5 text-xs font-medium text-foreground/80 backdrop-blur-md">
                <Clock3 className="size-3.5 text-primary" />
                <time dateTime={formatIsoDuration(elapsedSeconds)}>
                  {formatDuration(elapsedSeconds)}
                </time>
                <span className="text-muted-foreground">elapsed</span>
                <span
                  aria-hidden="true"
                  className="h-3 w-px bg-border"
                />
                <span className="text-muted-foreground">
                  Average generation: 40s+
                </span>
              </div>
            ) : null}
          </div>
        )}

        {error && (
          <div className="pointer-events-auto mt-6 w-full rounded-2xl border border-destructive/25 bg-card/90 p-5 shadow-sm backdrop-blur-xl">
            <h1 className="font-heading text-xl font-semibold">
              The design could not be completed
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {error.message}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <Button
                className="rounded-full"
                onClick={onBack}
                type="button"
                variant="outline"
              >
                <ArrowLeft />
                {secondaryActionLabel}
              </Button>
              {onRetry ? (
                <Button
                  className="rounded-full"
                  onClick={onRetry}
                  type="button"
                >
                  <RotateCcw />
                  Try again
                </Button>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
