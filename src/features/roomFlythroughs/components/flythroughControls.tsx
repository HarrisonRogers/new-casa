import {
  Check,
  Clock3,
  LoaderCircle,
  MoveUp,
  MoveUpLeft,
  MoveUpRight,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { FlythroughCameraPath } from '../roomFlythroughSchema';

interface FlythroughControlsProps {
  cameraPath: FlythroughCameraPath;
  isGenerating: boolean;
  isSubmitting: boolean;
  submitError?: string;
  onCameraPathChange: (cameraPath: FlythroughCameraPath) => void;
}

const cameraPaths: Array<{
  value: FlythroughCameraPath;
  label: string;
  description: string;
  icon: React.ReactNode;
}> = [
  {
    value: 'glideForward',
    label: 'Glide forward',
    description: 'A straight, calm move into the room',
    icon: <MoveUp />,
  },
  {
    value: 'revealLeft',
    label: 'Reveal left',
    description: 'Move in while revealing the left side',
    icon: <MoveUpLeft />,
  },
  {
    value: 'revealRight',
    label: 'Reveal right',
    description: 'Move in while revealing the right side',
    icon: <MoveUpRight />,
  },
];

export function FlythroughControls({
  cameraPath,
  isGenerating,
  isSubmitting,
  submitError,
  onCameraPathChange,
}: FlythroughControlsProps) {
  return (
    <aside className="rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Step 3
        </p>
        <h2 className="mt-1 font-heading text-xl font-semibold">
          Choose a camera path
        </h2>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          Subtle moves are the most believable and keep the design stable.
        </p>
      </div>

      <div className="mt-5 space-y-2">
        {cameraPaths.map((path) => {
          const isSelected = cameraPath === path.value;

          return (
            <button
              key={path.value}
              aria-pressed={isSelected}
              className={cn(
                'flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                isSelected
                  ? 'border-primary bg-primary/7'
                  : 'border-border bg-background hover:border-primary/35 hover:bg-muted/30',
              )}
              onClick={() => onCameraPathChange(path.value)}
              type="button"
            >
              <span
                className={cn(
                  'flex size-9 shrink-0 items-center justify-center rounded-xl [&_svg]:size-4',
                  isSelected
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground',
                )}
              >
                {path.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-card-foreground">
                  {path.label}
                </span>
                <span className="mt-0.5 block text-[11px] leading-4 text-muted-foreground">
                  {path.description}
                </span>
              </span>
              <span
                className={cn(
                  'flex size-5 shrink-0 items-center justify-center rounded-full border',
                  isSelected
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border text-transparent',
                )}
              >
                <Check className="size-3" />
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2 rounded-2xl bg-muted/55 p-3 text-xs">
        <div className="flex items-center gap-2">
          <Clock3 className="size-3.5 text-primary" />
          <span>
            <span className="block font-semibold text-foreground">5 sec</span>
            <span className="text-[10px] text-muted-foreground">Duration</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-3.5 text-primary" />
          <span>
            <span className="block font-semibold text-foreground">720p</span>
            <span className="text-[10px] text-muted-foreground">
              Silent video
            </span>
          </span>
        </div>
      </div>

      {submitError ? (
        <p className="mt-4 text-xs leading-5 text-destructive" role="alert">
          {submitError}
        </p>
      ) : null}

      <Button
        className="mt-5 h-11 w-full rounded-full text-sm"
        disabled={isGenerating || isSubmitting}
        type="submit"
      >
        {isGenerating || isSubmitting ? (
          <LoaderCircle className="animate-spin" />
        ) : (
          <Sparkles />
        )}
        {isGenerating
          ? 'Flythrough in progress'
          : isSubmitting
            ? 'Starting…'
            : 'Create flythrough'}
      </Button>

      <p className="mt-3 text-center text-[10px] leading-4 text-muted-foreground">
        One flythrough can be generated at a time. Completed videos are saved
        here automatically.
      </p>
    </aside>
  );
}
