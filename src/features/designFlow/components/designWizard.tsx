import { useEffect, useRef } from 'react';
import { useAuth } from '@clerk/tanstack-react-start';
import { useForm } from '@tanstack/react-form-start';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useAction, useMutation, useQuery } from 'convex/react';
import { usePostHog } from 'posthog-js/react';

import { api } from '../../../../convex/_generated/api';
import type { Id } from '../../../../convex/_generated/dataModel';
import type { DesignCategory } from '../../../../shared/designCategory';
import { getDesignCategory } from '../../../../shared/designCategory';
import { presentCustomStyle } from '@/features/customStyles/stylePresentation';
import { defaultCountry } from '../../../../shared/countries';
import Stepper, { Step } from '@/components/stepper';
import { PageHeading } from '@/features/dashboard/components/pageHeading';
import {
  designFlowDefaultValues,
  getDesignBrief,
  designFlowFormSchema,
  designFlowSchema,
} from '@/features/designFlow/designFlowSchema';
import type { RoomPhoto } from '@/features/designFlow/designFlowSchema';
import {
  createRoomPhotoValidationThumbnail,
  getRoomPhotoValidationError,
} from '@/features/designFlow/roomPhotoValidation';
import type { RoomPhotoValidationStatus } from '@/features/designFlow/roomPhotoValidation';
import {
  createSubmitErrorMap,
  getErrorMessage,
  getSubmitErrorMessage,
} from '@/lib/formError';
import { DesignCategoryStep } from './designCategoryStep';
import { DesignDetailsStep } from './designDetailsStep';
import { RoomPhotoStep } from './roomPhotoStep';
import { StyleBriefStep } from './styleBriefStep';
import { uploadRoomPhoto } from '../uploadRoomPhoto';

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

function isValidationCancelled(signal: AbortSignal) {
  return signal.aborted;
}

function getRoomPhotoValidationStatus(args: {
  error: unknown;
  isValidating: boolean;
  photo: RoomPhoto | null;
  validatedPhotoId: string | undefined;
}): RoomPhotoValidationStatus {
  if (args.isValidating) return 'validating';
  if (args.photo && args.validatedPhotoId === args.photo.id) return 'valid';
  if (args.error instanceof Error) return 'error';
  if (getErrorMessage(args.error)) return 'invalid';

  return 'idle';
}

export function DesignWizard() {
  const navigate = useNavigate();
  const { customStyle } = useSearch({
    from: '/_authenticated/dashboard/new-design',
  });
  const initialStyle = useQuery(
    api.customStyles.queries.getStyle.get,
    customStyle ? { styleId: customStyle } : 'skip',
  );
  const appliedStyle = useRef<string | undefined>(undefined);
  const { getToken, sessionClaims } = useAuth();
  const posthog = usePostHog();
  const currentUser = useQuery(api.users.queries.getCurrentUser.get);
  const validateRoomPhoto = useAction(
    api.designJobs.actions.validateRoomPhoto.validate,
  );
  const prepareDesignUpload = useMutation(
    api.designJobs.mutations.prepareDesignUpload.prepare,
  );
  const startDesignJob = useMutation(
    api.designJobs.mutations.startDesignJob.start,
  );
  const validatedPhotoIdRef = useRef<string | undefined>(undefined);
  const form = useForm({
    defaultValues: designFlowDefaultValues,
    validators: {
      onSubmit: designFlowFormSchema,
    },
    onSubmit: async ({ value, formApi }) => {
      const { photo: requestPhoto, ...request } =
        designFlowFormSchema.parse(value);
      const designRequest = {
        ...request,
        region: currentUser?.country ?? defaultCountry,
      };

      try {
        const uploadPreparation = await prepareDesignUpload(designRequest);

        if (uploadPreparation.kind === 'active') {
          await navigateToDesignJob(navigate, uploadPreparation.designJobId);
          return;
        }

        // Match ConvexProviderWithClerk: support both the Clerk integration
        // and older projects using a named Convex JWT template.
        const token = await getToken(
          sessionClaims?.aud === 'convex' ? {} : { template: 'convex' },
        );
        if (!token)
          throw new Error('Sign in again before uploading your space photo.');
        const originalImageStorageId = await uploadRoomPhoto(
          uploadPreparation.uploadUrl,
          requestPhoto,
          token,
        );
        const designJobId = await startDesignJob({
          ...designRequest,
          originalImageStorageId,
        });
        posthog.capture('design_generation_requested', {
          category: designRequest.category,
          change_flexibility: designRequest.changeFlexibility,
          style_source: value.selectedStyle?.source ?? 'none',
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
    if (!initialStyle || appliedStyle.current === initialStyle._id) return;
    appliedStyle.current = initialStyle._id;
    form.setFieldValue('category', getDesignCategory(initialStyle.category));
    form.setFieldValue('selectedStyle', presentCustomStyle(initialStyle));
  }, [initialStyle, form]);

  const changeCategory = (category: DesignCategory) => {
    if (form.getFieldValue('category') === category) return;
    form.setFieldValue('category', category);
    // Custom aesthetics can cross categories; changing a preset never discards notes.
    if (form.getFieldValue('selectedStyle')?.source === 'preset') {
      form.setFieldValue('selectedStyle', null);
    }
  };

  const validateSelectedPhoto = async ({
    value,
    signal,
  }: {
    value: RoomPhoto | null;
    signal: AbortSignal;
  }) => {
    if (!value || validatedPhotoIdRef.current === value.id) {
      return;
    }

    let imageDataUrl: string;

    try {
      imageDataUrl = await createRoomPhotoValidationThumbnail(value.url);
    } catch {
      return 'We could not open that image. Please choose another one.';
    }

    if (isValidationCancelled(signal)) return;

    try {
      const result = await validateRoomPhoto({ imageDataUrl });

      if (isValidationCancelled(signal)) return;

      if (form.getFieldValue('photo')?.id !== value.id) return;

      if (!result.isValid) {
        return getRoomPhotoValidationError(result.reasonCode);
      }

      changeCategory(result.category);
      validatedPhotoIdRef.current = value.id;
    } catch {
      if (isValidationCancelled(signal)) return;

      return new Error(
        'We could not validate that image right now. Press Continue to try again, or choose another photo.',
      );
    }
  };

  useEffect(() => {
    if (!currentUser) return;

    if (!form.getFieldMeta('changeFlexibility')?.isDirty) {
      form.setFieldValue(
        'changeFlexibility',
        currentUser.changeFlexibility ?? 'styling-only',
        { dontUpdateMeta: true, dontValidate: true },
      );
    }

    if (!form.getFieldMeta('budget')?.isDirty) {
      form.setFieldValue('budget', currentUser.averageRoomBudget ?? 1200, {
        dontUpdateMeta: true,
        dontValidate: true,
      });
    }
  }, [currentUser, form]);

  return (
    <main className="min-h-0 flex-1 overflow-y-auto bg-background">
      <div className="mx-auto flex min-h-full w-full max-w-6xl flex-col gap-7 px-4 py-7 sm:px-6 sm:py-9 lg:max-w-none lg:gap-0 lg:py-8 xl:px-12">
        <div className="lg:sr-only">
          <PageHeading eyebrow="Your next space" title="New design" />
        </div>
        {customStyle && initialStyle === null && (
          <p role="alert" className="mb-4 text-sm text-destructive">
            That custom style is no longer available. You can select another
            style in the next step.
          </p>
        )}
        <form.Subscribe
          selector={(state) =>
            [
              state.values.changeFlexibility,
              state.values.category,
              state.values.photo,
              state.values.brief,
              state.values.selectedStyle,
              state.values.budget,
              state.values.isPhotoValidating,
              state.isSubmitting,
              state.fieldMeta.photo?.errorMap.onBlur,
              getSubmitErrorMessage(state.errorMap.onSubmit),
            ] as const
          }
        >
          {([
            changeFlexibility,
            category,
            photo,
            brief,
            selectedStyle,
            budget,
            isPhotoValidating,
            isSubmitting,
            photoValidationError,
            submitError,
          ]) => (
            <Stepper
              backButtonProps={{ className: 'rounded-full' }}
              canContinue={(currentStep) =>
                (currentStep === 1 &&
                  photo !== null &&
                  (!getErrorMessage(photoValidationError) ||
                    photoValidationError instanceof Error)) ||
                currentStep === 2 ||
                (currentStep === 3 &&
                  designFlowSchema.shape.brief.safeParse(
                    getDesignBrief(selectedStyle, brief),
                  ).success) ||
                (currentStep === 4 && isValidBudget(budget))
              }
              className="justify-start"
              completeButtonText="Generate design"
              contentClassName="w-full"
              disableStepIndicators
              footerActionsClassName="lg:mt-4"
              footerClassName="border-t border-border/70 pt-0 sm:px-8 lg:border-t-0 lg:px-0"
              nextButtonProps={{
                className: 'h-10 rounded-full px-5',
                disabled: isSubmitting,
              }}
              onFinalStepCompleted={async () => {
                try {
                  await form.handleSubmit();
                  return form.state.isSubmitSuccessful;
                } catch (error) {
                  return false;
                }
              }}
              onStepContinue={async (currentStep) => {
                if (currentStep !== 1 || !photo) return true;

                form.setFieldValue('isPhotoValidating', true, {
                  dontUpdateMeta: true,
                  dontValidate: true,
                });

                try {
                  // Keep this validation scoped to the photo field. Using the
                  // submit trigger here also validates unfinished later steps.
                  const errors = await form.validateField('photo', 'blur');
                  return errors.length === 0;
                } finally {
                  form.setFieldValue('isPhotoValidating', false, {
                    dontUpdateMeta: true,
                    dontValidate: true,
                  });
                }
              }}
              stepCircleContainerClassName="max-w-6xl overflow-hidden rounded-3xl lg:max-w-none lg:overflow-visible lg:rounded-none lg:border-0 lg:bg-transparent lg:shadow-none"
              stepContainerClassName="px-5 pb-4 pt-5 sm:px-8 sm:pb-5 sm:pt-7 lg:px-0 lg:pt-6"
            >
              <Step className="lg:px-0">
                <form.Field
                  name="photo"
                  validators={{
                    onBlurAsync: validateSelectedPhoto,
                  }}
                >
                  {(photoField) => {
                    const validationError =
                      photoField.state.meta.errorMap.onBlur;
                    const validationStatus = getRoomPhotoValidationStatus({
                      error: validationError,
                      isValidating: isPhotoValidating,
                      photo: photoField.state.value,
                      validatedPhotoId: validatedPhotoIdRef.current,
                    });

                    return (
                      <RoomPhotoStep
                        photo={photoField.state.value}
                        validationError={
                          getErrorMessage(
                            photoField.state.meta.errorMap.onBlur,
                          ) ?? undefined
                        }
                        validationStatus={validationStatus}
                        onChange={(nextPhoto) => {
                          validatedPhotoIdRef.current = undefined;
                          form.setFieldValue('isPhotoValidating', false, {
                            dontUpdateMeta: true,
                            dontValidate: true,
                          });
                          photoField.setErrorMap({ onBlur: undefined });
                          photoField.handleChange(nextPhoto);
                        }}
                      />
                    );
                  }}
                </form.Field>
              </Step>
              <Step className="lg:px-0">
                <form.Field name="category">
                  {(field) => (
                    <DesignCategoryStep
                      category={field.state.value}
                      onChange={changeCategory}
                    />
                  )}
                </form.Field>
              </Step>
              <Step className="lg:px-0">
                <StyleBriefStep
                  category={category}
                  brief={brief}
                  selectedStyle={selectedStyle}
                  onBriefChange={(nextBrief) =>
                    form.setFieldValue('brief', nextBrief)
                  }
                  onStyleChange={(style) =>
                    form.setFieldValue('selectedStyle', style)
                  }
                />
              </Step>
              <Step className="lg:px-0">
                <DesignDetailsStep
                  category={category}
                  changeFlexibility={changeFlexibility}
                  onChangeFlexibility={(value) =>
                    form.setFieldValue('changeFlexibility', value)
                  }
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
