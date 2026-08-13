import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useAction, useMutation, useQuery } from 'convex/react';
import {
  AlertCircle,
  CheckCircle2,
  Circle,
  LoaderCircle,
  OctagonX,
  Sparkles,
} from 'lucide-react';
import { type ChatStatus, type FileUIPart } from 'ai';

import { api } from '../../../../convex/_generated/api';
import { type Doc, type Id } from '../../../../convex/_generated/dataModel';
import { defaultCountry } from '../../../../shared/countries';
import {
  allowedRoomImageMediaTypes,
  maxRoomImageBytes,
} from '../../../../shared/roomImages';
import { Bubble, BubbleContent } from '@/components/ui/bubble';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { Spinner } from '@/components/ui/spinner';
import { ChatComposer, type DesignComposerRequest } from './chatComposer';
import { DesignPlanCard } from './designPlanCard';
import { GeneratedRoomResult } from './generatedRoomResult';
import { ProductResults } from './productResults';
import { RoomAnalysisCard } from './roomAnalysisCard';

type DesignChatView = {
  chat: Doc<'designChats'>;
  job: Doc<'designJobs'> | null;
  roomImageUrl: string | null;
  generatedImageUrl: string | null;
};

type PersistedDesignChatProps = {
  designChatId: Id<'designChats'>;
};

export function PersistedDesignChat({
  designChatId,
}: PersistedDesignChatProps) {
  const navigate = useNavigate();
  const chatView: DesignChatView | null | undefined = useQuery(
    api.designChats.queries.getDesignChat.get,
    { designChatId },
  );
  const currentUser = useQuery(api.users.queries.getCurrentUser.get);
  const generateUploadUrl = useMutation(
    api.roomImages.mutations.generateRoomImageUploadUrl.generate,
  );
  const confirmUpload = useAction(
    api.roomImages.actions.confirmRoomImageUpload.confirm,
  );
  const startDesignJob = useMutation(
    api.designJobs.mutations.startDesignJob.startJob,
  );
  const cancelDesignJob = useMutation(
    api.designJobs.mutations.cancelDesignJob.cancelJob,
  );
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  if (chatView === undefined || currentUser === undefined) {
    return <CenteredStatus label="Loading design chat…" />;
  }

  if (chatView === null) {
    return (
      <Empty className="m-auto max-w-xl py-16">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <AlertCircle />
          </EmptyMedia>
          <EmptyTitle>Design chat not found</EmptyTitle>
          <EmptyDescription>
            This chat does not exist or is not available to your account.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const job = chatView.job;
  const isActive = job?.status === 'queued' || job?.status === 'running';
  const chatStatus: ChatStatus = isActive
    ? 'submitted'
    : job?.status === 'failed'
      ? 'error'
      : 'ready';
  const defaultBudget = currentUser?.averageRoomBudget ?? 1200;
  const defaultRegion = currentUser?.country ?? defaultCountry;

  const submitRequest = async (request: DesignComposerRequest) => {
    setSubmissionError(null);
    const roomImageFile = request.files[0];

    try {
      const blob = await filePartToBlob(roomImageFile);

      if (
        blob.size <= 0 ||
        blob.size > maxRoomImageBytes ||
        !allowedRoomImageMediaTypes.some((mediaType) => mediaType === blob.type)
      ) {
        throw new Error(
          'Room images must be JPEG, PNG, or WebP files no larger than 12 MiB.',
        );
      }

      const uploadUrl = await generateUploadUrl({});
      const uploadResponse = await fetch(uploadUrl, {
        method: 'POST',
        headers: { 'Content-Type': blob.type },
        body: blob,
      });

      if (!uploadResponse.ok) {
        throw new Error('The room image could not be uploaded.');
      }

      const uploadResult: unknown = await uploadResponse.json();

      if (!isStorageUploadResult(uploadResult)) {
        throw new Error('The room image upload returned an invalid response.');
      }

      const roomImageId = await confirmUpload({
        designChatId,
        storageId: uploadResult.storageId as Id<'_storage'>,
      });

      await startDesignJob({
        designChatId,
        roomImageId,
        brief: request.text,
        region: request.region,
        budget: request.budget,
        styleName: request.styleName,
      });
    } catch (error) {
      const activeDesignChatId = getActiveDesignChatId(error);

      if (activeDesignChatId) {
        await navigate({
          to: '/dashboard/designs/$designChatId',
          params: { designChatId: activeDesignChatId },
        });
        return;
      }

      const message =
        error instanceof Error
          ? error.message
          : 'The design request could not be started.';
      setSubmissionError(message);
      throw error;
    }
  };

  return (
    <main className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 py-8 md:px-8 md:py-10">
          {!job ? <DormRoomEmptyState /> : null}

          {job && chatView.roomImageUrl ? (
            <UserDesignRequest
              imageUrl={chatView.roomImageUrl}
              brief={job.brief}
            />
          ) : null}

          {job ? <DesignJobProgress job={job} /> : null}

          {job?.analysis ? <RoomAnalysisCard analysis={job.analysis} /> : null}

          {job?.productSearch ? (
            <ProductResults
              title={`${job.productSearch.products.length} affordable products found`}
              summary={job.productSearch.querySummary}
              products={job.productSearch.products}
              sourceUrls={job.productSearch.sourceUrls}
              estimatedTotal={job.productSearch.estimatedTotal}
              currency={job.productSearch.currency}
            />
          ) : null}

          {job?.verifiedProducts ? (
            <ProductResults
              title={`${job.verifiedProducts.products.length} retailer listings verified`}
              summary={job.verifiedProducts.summary}
              products={job.verifiedProducts.products}
              sourceUrls={job.verifiedProducts.sourceUrls}
              estimatedTotal={job.verifiedProducts.estimatedTotal}
              currency={job.verifiedProducts.currency}
            />
          ) : null}

          {job?.plan ? <DesignPlanCard plan={job.plan} /> : null}

          {job?.render && chatView.generatedImageUrl ? (
            <GeneratedRoomResult
              result={job.render}
              imageUrl={chatView.generatedImageUrl}
              originalImageUrl={chatView.roomImageUrl ?? undefined}
              products={job.verifiedProducts?.products ?? []}
            />
          ) : null}

          {job?.status === 'failed' ? (
            <Bubble variant="destructive" className="max-w-full">
              <BubbleContent className="flex items-start gap-3 rounded-2xl p-4">
                <OctagonX className="mt-0.5 size-4 shrink-0" />
                <div>
                  <p className="text-sm font-medium">The design run stopped</p>
                  <p className="mt-1 text-xs opacity-80">
                    {job.errorSummary ??
                      'One of the required design steps could not finish. No later steps were run.'}
                  </p>
                </div>
              </BubbleContent>
            </Bubble>
          ) : null}

          {submissionError ? (
            <p role="alert" className="text-sm text-destructive">
              {submissionError}
            </p>
          ) : null}
        </div>
      </div>

      {!job ? (
        <ChatComposer
          status={chatStatus}
          hasRoomImage={false}
          defaultBudget={defaultBudget}
          defaultRegion={defaultRegion}
          onSubmit={submitRequest}
          onStop={() => undefined}
        />
      ) : null}

      {isActive ? (
        <div className="border-t bg-background/95 px-4 py-3 backdrop-blur">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
            <p className="text-xs text-muted-foreground">
              You can leave this page. The design will keep running.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full"
              onClick={() => void cancelDesignJob({ designJobId: job._id })}
            >
              Cancel run
            </Button>
          </div>
        </div>
      ) : null}
    </main>
  );
}

function DormRoomEmptyState() {
  return (
    <Empty className="m-auto max-w-2xl border-0 py-12">
      <EmptyHeader className="max-w-xl">
        <EmptyMedia variant="icon" className="mb-3 size-12 rounded-2xl">
          <Sparkles />
        </EmptyMedia>
        <EmptyTitle className="font-heading text-2xl font-semibold md:text-3xl">
          Let&apos;s make your room feel like home
        </EmptyTitle>
        <EmptyDescription className="mt-1 max-w-xl text-sm leading-6 md:text-base">
          Upload a clear room photo and describe the look you want. Your design
          will continue running even if you leave this page.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

function UserDesignRequest({
  imageUrl,
  brief,
}: {
  imageUrl: string;
  brief: string;
}) {
  return (
    <div className="ml-auto w-full max-w-xl overflow-hidden rounded-2xl bg-foreground text-background">
      <img
        src={imageUrl}
        alt="Uploaded room"
        className="aspect-[3/2] w-full object-cover"
      />
      <p className="px-4 py-3 text-sm leading-6">{brief}</p>
    </div>
  );
}

function DesignJobProgress({ job }: { job: Doc<'designJobs'> }) {
  const isActive = job.status === 'queued' || job.status === 'running';
  const isCompleted = job.status === 'completed';

  return (
    <section className="rounded-2xl border bg-card p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
          {isActive ? (
            <Spinner />
          ) : isCompleted ? (
            <CheckCircle2 className="size-4" />
          ) : (
            <Circle className="size-4" />
          )}
        </span>
        <div>
          <p className="text-sm font-semibold">Design run</p>
          <p className="text-xs text-muted-foreground">{job.progressLabel}</p>
        </div>
      </div>
    </section>
  );
}

function CenteredStatus({ label }: { label: string }) {
  return (
    <div className="flex min-h-0 flex-1 items-center justify-center gap-2 text-sm text-muted-foreground">
      <LoaderCircle className="size-4 animate-spin" />
      {label}
    </div>
  );
}

async function filePartToBlob(file: FileUIPart) {
  const response = await fetch(file.url);

  if (!response.ok) {
    throw new Error('The selected room image could not be read.');
  }

  const blob = await response.blob();
  return blob.type ? blob : blob.slice(0, blob.size, file.mediaType);
}

function isStorageUploadResult(value: unknown): value is { storageId: string } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'storageId' in value &&
    typeof value.storageId === 'string'
  );
}

function getActiveDesignChatId(error: unknown) {
  if (
    typeof error !== 'object' ||
    error === null ||
    !('data' in error) ||
    typeof error.data !== 'object' ||
    error.data === null ||
    !('code' in error.data) ||
    error.data.code !== 'ACTIVE_DESIGN_JOB' ||
    !('designChatId' in error.data) ||
    typeof error.data.designChatId !== 'string'
  ) {
    return null;
  }

  return error.data.designChatId as Id<'designChats'>;
}
