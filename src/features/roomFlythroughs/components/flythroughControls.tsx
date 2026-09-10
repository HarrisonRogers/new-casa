import { LoaderCircle, Video } from 'lucide-react';

import { Button } from '@/components/ui/button';

interface FlythroughControlsProps {
  isGenerating: boolean;
  isSubmitting: boolean;
  submitError?: string;
}

export function FlythroughControls({
  isGenerating,
  isSubmitting,
  submitError,
}: FlythroughControlsProps) {
  return (
    <div>
      {submitError ? (
        <p className="mb-3 text-xs leading-5 text-destructive" role="alert">
          {submitError}
        </p>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          5 seconds · 720p · no audio
        </p>
        <Button
          className="h-11 w-full rounded-full px-6 text-sm sm:w-auto"
          disabled={isGenerating || isSubmitting}
          type="submit"
        >
          {isGenerating || isSubmitting ? (
            <LoaderCircle className="animate-spin" />
          ) : (
            <Video />
          )}
          {isGenerating
            ? 'Flythrough in progress'
            : isSubmitting
              ? 'Starting…'
              : 'Create flythrough'}
        </Button>
      </div>
    </div>
  );
}
