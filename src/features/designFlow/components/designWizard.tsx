import { useEffect, useState } from 'react';
import { useForm } from '@tanstack/react-form-start';
import { useNavigate } from '@tanstack/react-router';
import { useMutation, useQuery } from 'convex/react';
import { WandSparkles } from 'lucide-react';

import { api } from '../../../../convex/_generated/api';
import type { Id } from '../../../../convex/_generated/dataModel';
import { defaultCountry } from '../../../../shared/countries';
import Stepper, { Step } from '@/components/stepper';
import {
  designFlowDefaultValues,
  designFlowSchema,
  designUploadResponseSchema,
} from '@/features/designFlow/designFlowSchema';
import type { RoomPhoto } from '@/features/designFlow/designFlowSchema';
import { createSubmitErrorMap, getSubmitErrorMessage } from '@/lib/formError';
import { DesignDetailsStep } from './designDetailsStep';
import { RoomPhotoStep } from './roomPhotoStep';
import { StyleBriefStep } from './styleBriefStep';

async function uploadRoomPhoto(uploadUrl: string, photo: RoomPhoto) {
  const photoResponse = await fetch(photo.url);

  if (!photoResponse.ok) {
    throw new Error('The selected room photo could not be read.');
  }

  const photoBlob = await photoResponse.blob();

  if (photoBlob.size !== photo.size) {
    throw new Error('The selected room photo changed before it was uploaded.');
  }

  const uploadResponse = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      'Content-Type': photo.mediaType,
    },
    body: photoBlob,
  });

  if (!uploadResponse.ok) {
    throw new Error('The room photo could not be uploaded.');
  }

  const parsedResponse = designUploadResponseSchema.safeParse(
    await uploadResponse.json(),
  );

  if (!parsedResponse.success) {
    throw new Error('The room photo upload returned an invalid response.');
  }

  return parsedResponse.data.storageId as Id<'_storage'>;
}

function navigateToDesignJob(
  navigate: ReturnType<typeof useNavigate>,
  designJobId: Id<'designJobs'>,
) {
  return navigate({
    to: '/dashboard/new-design/$designJobId',
    params: { designJobId },
    replace: true,
  });
}

function isValidBudget(budget: number | null) {
  return designFlowSchema.shape.budget.safeParse(budget).success;
}

export function DesignWizard() {
  const navigate = useNavigate();
  const currentUser = useQuery(api.users.queries.getCurrentUser.get);
  const prepareDesignUpload = useMutation(
    api.designJobs.mutations.prepareDesignUpload.prepare,
  );
  const startDesignJob = useMutation(
    api.designJobs.mutations.startDesignJob.start,
  );
  const updateDesignPreferences = useMutation(
    api.users.mutations.updateDesignPreferences.update,
  );
  const [step, setStep] = useState(1);
  const form = useForm({
    defaultValues: designFlowDefaultValues,
    validators: {
      onSubmit: designFlowSchema,
    },
    onSubmit: async ({ value, formApi }) => {
      const request = designFlowSchema.parse(value);
      const region = currentUser?.country ?? defaultCountry;

      try {
        if (
          currentUser?.changeFlexibility &&
          currentUser.averageRoomBudget !== request.budget
        ) {
          await updateDesignPreferences({
            country: region,
            averageRoomBudget: request.budget,
            changeFlexibility: currentUser.changeFlexibility,
          });
        }

        const uploadPreparation = await prepareDesignUpload({
          brief: request.brief,
          region,
          budget: request.budget,
          styleName: request.styleName,
          originalImageBytes: request.photo.size,
          originalImageMediaType: request.photo.mediaType,
        });

        if (uploadPreparation.kind === 'active') {
          await navigateToDesignJob(navigate, uploadPreparation.designJobId);
          return;
        }

        const originalImageStorageId = await uploadRoomPhoto(
          uploadPreparation.uploadUrl,
          request.photo,
        );
        const designJobId = await startDesignJob({
          brief: request.brief,
          region,
          budget: request.budget,
          styleName: request.styleName,
          originalImageStorageId,
          originalImageBytes: request.photo.size,
          originalImageMediaType: request.photo.mediaType,
        });

        await navigateToDesignJob(navigate, designJobId);
      } catch (caughtError) {
        formApi.setErrorMap(
          createSubmitErrorMap(
            caughtError,
            'We could not start your design. Please try again.',
          ),
        );
        throw caughtError;
      }
    },
  });

  useEffect(() => {
    if (!currentUser) return;

    if (!form.getFieldMeta('budget')?.isDirty) {
      form.setFieldValue('budget', currentUser.averageRoomBudget ?? 1200, {
        dontUpdateMeta: true,
        dontValidate: true,
      });
    }
  }, [currentUser, form]);

  return (
    <main className="min-h-0 flex-1 overflow-y-auto bg-background">
      <div className="mx-auto flex min-h-full w-full max-w-6xl flex-col px-4 py-6 sm:px-6 sm:py-8 lg:max-w-none lg:px-10 lg:py-8 xl:px-12">
        <header className="mb-5 flex items-center gap-3 lg:mb-6">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <WandSparkles className="size-5" />
            </span>
            <div>
              <p className="text-sm font-semibold">Create a design</p>
              <p className="text-xs text-muted-foreground">
                Three quick steps, then we’ll generate your room
              </p>
            </div>
          </div>
        </header>

        <form.Subscribe
          selector={(state) =>
            [
              state.values.photo,
              state.values.brief,
              state.values.styleName,
              state.values.budget,
              state.isSubmitting,
              getSubmitErrorMessage(state.errorMap.onSubmit),
            ] as const
          }
        >
          {([photo, brief, styleName, budget, isSubmitting, submitError]) => (
            <Stepper
              backButtonProps={{ className: 'rounded-full' }}
              canContinue={(currentStep) =>
                (currentStep === 1 && photo !== null) ||
                (currentStep === 2 && brief.trim().length > 0) ||
                (currentStep === 3 && isValidBudget(budget))
              }
              className="justify-start"
              completeButtonText="Generate design"
              contentClassName="w-full"
              disableStepIndicators
              footerClassName="border-t border-border/70 pt-0 sm:px-8 lg:px-0"
              initialStep={step}
              nextButtonProps={{
                className: 'h-10 rounded-full px-5',
                disabled: isSubmitting,
              }}
              onFinalStepCompleted={async () => {
                try {
                  await form.handleSubmit();
                  return form.state.isSubmitSuccessful;
                } catch {
                  return false;
                }
              }}
              onStepChange={setStep}
              stepCircleContainerClassName="max-w-6xl overflow-hidden rounded-3xl lg:max-w-none lg:rounded-none lg:border-0 lg:bg-transparent lg:shadow-none"
              stepContainerClassName="px-5 pb-4 pt-5 sm:px-8 sm:pb-5 sm:pt-7 lg:px-0 lg:pt-6"
            >
              <Step className="lg:px-0">
                <RoomPhotoStep
                  photo={photo}
                  onChange={(nextPhoto) =>
                    form.setFieldValue('photo', nextPhoto)
                  }
                />
              </Step>
              <Step className="lg:px-0">
                <StyleBriefStep
                  brief={brief}
                  styleName={styleName}
                  onBriefChange={(nextBrief) =>
                    form.setFieldValue('brief', nextBrief)
                  }
                  onStyleChange={(style) => {
                    form.setFieldValue('styleName', style.name);
                    form.setFieldValue('brief', style.prompt);
                  }}
                />
              </Step>
              <Step className="lg:px-0">
                <DesignDetailsStep
                  budget={budget}
                  country={currentUser?.country ?? defaultCountry}
                  onBudgetChange={(nextBudget) =>
                    form.setFieldValue('budget', nextBudget)
                  }
                />
                {submitError ? (
                  <p
                    className="mt-5 rounded-xl border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                    role="alert"
                  >
                    {submitError}
                  </p>
                ) : null}
              </Step>
            </Stepper>
          )}
        </form.Subscribe>
      </div>
    </main>
  );
}
