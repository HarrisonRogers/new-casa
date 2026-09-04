import { useMutation } from '@tanstack/react-query';
import { useMutation as useConvexMutation } from 'convex/react';
import { Download, LoaderCircle } from 'lucide-react';

import { api } from '../../../../convex/_generated/api';
import type { Id } from '../../../../convex/_generated/dataModel';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { getErrorMessage } from '@/lib/formError';

interface RetrySavingButtonProps {
  flythroughId: Id<'roomFlythroughs'>;
  disabled: boolean;
}

export function RetrySavingButton({
  flythroughId,
  disabled,
}: RetrySavingButtonProps) {
  const retrySaving = useConvexMutation(
    api.roomFlythroughs.mutations.retrySavingFlythrough.retry,
  );
  const retry = useMutation({
    mutationFn: () => retrySaving({ flythroughId }),
    retry: false,
    onSuccess: () => {
      toast.add({
        title: 'Retrying saving',
        description:
          'Retrieving your existing video. No new render has been requested.',
        type: 'info',
      });
    },
    onError: (error) => {
      toast.add({
        title: 'Could not retry saving',
        description: getErrorMessage(error) ?? 'Please try again later.',
        type: 'error',
      });
    },
  });

  return (
    <div className="mt-3 flex flex-wrap items-center gap-3">
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="rounded-full"
        disabled={disabled || retry.isPending}
        onClick={() => retry.mutate()}
      >
        {retry.isPending ? (
          <LoaderCircle className="animate-spin" />
        ) : (
          <Download />
        )}
        {retry.isPending ? 'Starting…' : 'Retry saving'}
      </Button>
      <p className="text-xs leading-5 text-muted-foreground">
        {disabled
          ? 'Available when your current flythrough finishes.'
          : 'Uses the existing render. Does not generate a new video.'}
      </p>
    </div>
  );
}
