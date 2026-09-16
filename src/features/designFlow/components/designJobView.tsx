import { useMemo, useState } from 'react';
import { Navigate, useNavigate } from '@tanstack/react-router';
import { useMutation, useQuery } from 'convex/react';
import { WandSparkles } from 'lucide-react';

import { api } from '../../../../convex/_generated/api';
import { Button } from '@/components/ui/button';
import { DesignGenerationState } from './designGenerationState';

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : 'We could not update this design. Please try again.';
}

interface DesignJobViewProps {
  designJobId: string;
}

export function DesignJobView({ designJobId }: DesignJobViewProps) {
  const navigate = useNavigate();
  const job = useQuery(api.designJobs.queries.getDesignJob.get, {
    designJobId,
  });
  const retryDesignJob = useMutation(
    api.designJobs.mutations.retryDesignJob.retry,
  );
  const discardFailedDesignJob = useMutation(
    api.designJobs.mutations.discardFailedDesignJob.discard,
  );
  const [actionError, setActionError] = useState<string>();
  const generationError = useMemo(() => {
    const message = actionError ?? job?.errorMessage;
    return message ? new Error(message) : undefined;
  }, [actionError, job?.errorMessage]);

  if (job === undefined) {
    return (
      <DesignGenerationState
        isImageReady={false}
        statusText="Generating your redesigned space…"
      />
    );
  }

  if (job === null) {
    return (
      <main className="flex min-h-0 flex-1 items-center justify-center bg-background px-6 py-10">
        <div className="max-w-md text-center">
          <WandSparkles className="mx-auto size-9 text-muted-foreground" />
          <h1 className="mt-4 font-heading text-2xl font-semibold">
            Design not found
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            This design does not exist or is not available to your account.
          </p>
          <Button
            className="mt-6 rounded-full"
            onClick={() => void navigate({ to: '/dashboard/new-design' })}
            type="button"
          >
            Start a new design
          </Button>
        </div>
      </main>
    );
  }

  if (
    job.conversationId !== job._id ||
    (job.status === 'completed' && job.design)
  ) {
    return (
      <Navigate
        to="/dashboard/my-designs/$chatId"
        params={{ chatId: job.conversationId }}
        replace
      />
    );
  }

  if (job.status === 'completed') {
    return (
      <main className="flex min-h-0 flex-1 items-center justify-center bg-background px-6 py-10">
        <div className="max-w-md text-center">
          <WandSparkles className="mx-auto size-9 text-muted-foreground" />
          <h1 className="mt-4 font-heading text-2xl font-semibold">
            Design image unavailable
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            The design finished, but its saved image could not be loaded.
          </p>
          <Button
            className="mt-6 rounded-full"
            onClick={() =>
              void navigate({ to: '/dashboard/new-design', replace: true })
            }
            type="button"
          >
            Start a new design
          </Button>
        </div>
      </main>
    );
  }

  const requiresAnotherPhoto = job.failureCode === 'invalidRoomPhoto';

  return (
    <DesignGenerationState
      error={generationError}
      isImageReady={false}
      startedAt={job._creationTime}
      statusText="Generating your redesigned space…"
      secondaryActionLabel={
        requiresAnotherPhoto ? 'Choose another photo' : 'Start over'
      }
      onBack={() => {
        setActionError(undefined);
        void discardFailedDesignJob({ designJobId: job._id })
          .then(() => navigate({ to: '/dashboard/new-design', replace: true }))
          .catch((error: unknown) => {
            setActionError(getErrorMessage(error));
          });
      }}
      onRetry={
        requiresAnotherPhoto
          ? undefined
          : () => {
              setActionError(undefined);
              void retryDesignJob({ designJobId: job._id }).catch(
                (error: unknown) => {
                  setActionError(getErrorMessage(error));
                },
              );
            }
      }
    />
  );
}
