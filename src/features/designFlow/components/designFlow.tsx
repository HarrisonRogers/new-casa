import { useEffect, useMemo, useRef, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { useForm } from '@tanstack/react-form-start';
import { useMutation, useQuery } from 'convex/react';
import { DefaultChatTransport } from 'ai';
import { WandSparkles } from 'lucide-react';
import { nanoid } from 'nanoid';

import { api } from '../../../../convex/_generated/api';
import { defaultCountry } from '../../../../shared/countries';
import Stepper, { Step } from '@/components/stepper';
import { type DesignAgentUIMessage } from '@/features/design-chat/agents/designAgentTypes';
import { type Country } from '@/features/onboarding/onboardingOptions';
import {
  designFlowDefaultValues,
  designFlowSchema,
} from '@/features/designFlow/designFlowSchema';
import {
  findCompletedDesign,
  getGenerationError,
  getGenerationStatus,
} from '@/features/designFlow/designFlowMessages';
import { createSubmitErrorMap, getSubmitErrorMessage } from '@/lib/formError';
import { DesignDetailsStep } from './designDetailsStep';
import { DesignGenerationState } from './designGenerationState';
import { DesignResultView } from './designResultView';
import { RoomPhotoStep } from './roomPhotoStep';
import { StyleBriefStep } from './styleBriefStep';

type FlowPhase = 'wizard' | 'generating' | 'complete';

export function DesignFlow() {
  const currentUser = useQuery(api.users.queries.getCurrentUser.get);
  const updateDesignPreferences = useMutation(
    api.users.mutations.updateDesignPreferences.update,
  );
  const saveKey = useRef(nanoid());
  const [phase, setPhase] = useState<FlowPhase>('wizard');
  const [step, setStep] = useState(1);
  const latestRequestOptions = useRef<{
    budget: number;
    region: Country;
    styleName?: string;
  }>({
    budget: 1200,
    region: defaultCountry,
    styleName: undefined,
  });

  const transport = useMemo(
    () =>
      new DefaultChatTransport<DesignAgentUIMessage>({
        api: '/api/design-chat',
        prepareSendMessagesRequest: ({
          id,
          messages,
          body,
          trigger,
          messageId,
        }) => ({
          body: {
            ...body,
            id,
            messages,
            trigger,
            messageId,
            saveKey: saveKey.current,
          },
        }),
      }),
    [],
  );
  const {
    messages,
    sendMessage,
    status,
    stop,
    error,
    clearError,
    regenerate,
    setMessages,
  } = useChat<DesignAgentUIMessage>({ transport, throttle: 50 });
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
      } catch (caughtError) {
        formApi.setErrorMap(
          createSubmitErrorMap(
            caughtError,
            'We could not save your profile preferences. Please try again.',
          ),
        );
        throw caughtError;
      }

      latestRequestOptions.current = {
        budget: request.budget,
        region,
        styleName: request.styleName,
      };
      clearError();
      setPhase('generating');

      await sendMessage(
        {
          text: request.brief,
          files: [
            {
              filename: request.photo.filename,
              mediaType: request.photo.mediaType,
              type: 'file',
              url: request.photo.url,
            },
          ],
        },
        { body: latestRequestOptions.current },
      );
    },
  });
  const completedDesign = findCompletedDesign(messages);
  const generationError =
    error ??
    getGenerationError(messages, status, completedDesign !== undefined);

  useEffect(() => {
    if (!currentUser) return;

    if (!form.getFieldMeta('budget')?.isDirty) {
      form.setFieldValue('budget', currentUser.averageRoomBudget ?? 1200, {
        dontUpdateMeta: true,
        dontValidate: true,
      });
    }
  }, [currentUser, form]);

  useEffect(() => {
    if (phase === 'generating' && status === 'ready' && completedDesign) {
      setPhase('complete');
    }
  }, [completedDesign, phase, status]);

  const reviewAfterError = () => {
    clearError();
    setMessages([]);
    saveKey.current = nanoid();
    setPhase('wizard');
    setStep(3);
  };

  const startOver = () => {
    if (status === 'submitted' || status === 'streaming') {
      void stop();
    }

    clearError();
    setMessages([]);
    saveKey.current = nanoid();
    form.reset({
      ...designFlowDefaultValues,
      budget: currentUser?.averageRoomBudget ?? 1200,
    });
    setStep(1);
    setPhase('wizard');
  };

  const submittedPhoto = form.state.values.photo;

  if (phase === 'complete' && completedDesign && submittedPhoto) {
    return (
      <DesignResultView
        originalImageUrl={submittedPhoto.url}
        products={completedDesign.products}
        result={completedDesign.result}
        onStartOver={startOver}
      />
    );
  }

  if (phase === 'generating') {
    return (
      <DesignGenerationState
        error={generationError}
        isImageReady={completedDesign !== undefined}
        statusText={getGenerationStatus(messages)}
        onBack={reviewAfterError}
        onRetry={() => {
          clearError();
          void regenerate({ body: latestRequestOptions.current });
        }}
      />
    );
  }

  return (
    <main className="min-h-0 flex-1 overflow-y-auto bg-background">
      <div className="mx-auto flex min-h-full w-full max-w-6xl flex-col px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <header className="mb-5 flex items-center gap-3">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <WandSparkles className="size-5" />
            </span>
            <div>
              <p className="text-sm font-semibold">Create a design</p>
              <p className="text-xs text-muted-foreground">
                Three quick steps, then we’ll build your room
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
              footerClassName="border-t border-border/70 pt-0 sm:px-8"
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
              stepCircleContainerClassName="max-w-6xl overflow-hidden rounded-3xl"
              stepContainerClassName="px-5 pb-4 pt-5 sm:px-8 sm:pb-5 sm:pt-7"
            >
              <Step>
                <RoomPhotoStep
                  photo={photo}
                  onChange={(nextPhoto) =>
                    form.setFieldValue('photo', nextPhoto)
                  }
                />
              </Step>
              <Step>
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
              <Step>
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

function isValidBudget(budget: number | null) {
  return designFlowSchema.shape.budget.safeParse(budget).success;
}
