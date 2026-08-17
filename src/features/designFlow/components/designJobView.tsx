import { useMemo, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useMutation, useQuery } from 'convex/react';
import { WandSparkles } from 'lucide-react';

import { api } from '../../../../convex/_generated/api';
import { type Id } from '../../../../convex/_generated/dataModel';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { DesignGenerationState } from './designGenerationState';
import { DesignResultView } from './designResultView';

interface DesignJobViewProps {
  designJobId: Id<'designJobs'>;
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
    return <DesignJobPending />;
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
    job.status === 'completed' &&
    job.design?.imageUrl &&
    job.originalImageUrl
  ) {
    return (
      <DesignResultView
        generatedImageMediaType={job.design.imageMediaType}
        generatedImageUrl={job.design.imageUrl}
        imageAlt={job.design.imageAlt}
        originalImageUrl={job.originalImageUrl}
        onStartOver={() =>
          void navigate({ to: '/dashboard/new-design', replace: true })
        }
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

  return (
    <DesignGenerationState
      error={generationError}
      isImageReady={false}
      startedAt={job._creationTime}
      statusText={progressMessages[job.progress]}
      secondaryActionLabel="Start over"
      onBack={() => {
        setActionError(undefined);
        void discardFailedDesignJob({ designJobId })
          .then(() => navigate({ to: '/dashboard/new-design', replace: true }))
          .catch((error: unknown) => {
            setActionError(getErrorMessage(error));
          });
      }}
      onRetry={() => {
        setActionError(undefined);
        void retryDesignJob({ designJobId }).catch((error: unknown) => {
          setActionError(getErrorMessage(error));
        });
      }}
    />
  );
}

const progressMessages = {
  queued: 'Preparing your design…',
  planning: 'Shaping the design direction…',
  rendering: 'Rendering your redesigned room…',
  saving: 'Saving your finished design…',
} as const;

function DesignJobPending() {
  return (
    <main className="flex min-h-0 flex-1 items-center justify-center bg-background">
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <Spinner className="size-5" />
        Loading design…
      </div>
    </main>
  );
}

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : 'We could not update this design. Please try again.';
}
