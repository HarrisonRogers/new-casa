import { useForm } from '@tanstack/react-form-start';
import { useMutation } from 'convex/react';
import { WandSparkles } from 'lucide-react';

import { api } from '../../../../convex/_generated/api';
import Stepper, { Step } from '@/components/stepper';
import {
  maximumAverageRoomBudget,
  minimumAverageRoomBudget,
  type ChangeFlexibility,
  type Country,
} from '@/features/onboarding/onboardingOptions';
import { BudgetQuestion } from './budgetQuestion';
import { ChangeFlexibilityQuestion } from './changeFlexibilityQuestion';
import { CountryQuestion } from './countryQuestion';

function getSubmitError(error: unknown) {
  if (typeof error === 'string') {
    return error;
  }

  if (
    typeof error === 'object' &&
    error !== null &&
    'form' in error &&
    typeof error.form === 'string'
  ) {
    return error.form;
  }

  return null;
}

export function OnboardingQuiz() {
  const completeOnboarding = useMutation(
    api.users.mutations.completeOnboarding.complete,
  );
  const form = useForm({
    defaultValues: {
      country: null as Country | null,
      averageRoomBudget: null as number | null,
      changeFlexibility: null as ChangeFlexibility | null,
    },
    onSubmit: async ({ value, formApi }) => {
      if (
        !value.country ||
        !value.averageRoomBudget ||
        !Number.isFinite(value.averageRoomBudget) ||
        value.averageRoomBudget < minimumAverageRoomBudget ||
        value.averageRoomBudget > maximumAverageRoomBudget ||
        !value.changeFlexibility
      ) {
        const message = 'Complete each onboarding question before continuing.';
        formApi.setErrorMap({
          onSubmit: { form: message, fields: {} },
        });
        throw new Error(message);
      }

      try {
        await completeOnboarding({
          country: value.country,
          averageRoomBudget: value.averageRoomBudget,
          changeFlexibility: value.changeFlexibility,
        });
      } catch (caughtError) {
        const message =
          caughtError instanceof Error
            ? caughtError.message
            : 'We could not save your answers. Please try again.';
        formApi.setErrorMap({
          onSubmit: { form: message, fields: {} },
        });
        throw caughtError;
      }
    },
  });

  return (
    <main className="relative flex min-h-svh overflow-x-hidden bg-background px-4 py-6 sm:px-6 sm:py-10">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 top-16 size-96 rounded-full bg-primary/8 blur-3xl" />
        <div className="absolute -right-32 bottom-0 size-96 rounded-full bg-primary/6 blur-3xl" />
      </div>

      <div className="relative mx-auto flex w-full max-w-3xl flex-col">
        <header className="mb-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <WandSparkles className="size-4" />
            </span>
            <span className="text-sm font-semibold">Interior AI</span>
          </div>
        </header>

        <form
          className="flex flex-1"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void form.handleSubmit();
          }}
        >
          <form.Subscribe
            selector={(state) =>
              [
                state.values.country,
                state.values.averageRoomBudget,
                state.values.changeFlexibility,
                state.isSubmitting,
                getSubmitError(state.errorMap.onSubmit),
              ] as const
            }
          >
            {([
              country,
              averageRoomBudget,
              changeFlexibility,
              isSubmitting,
              submitError,
            ]) => (
              <Stepper
                canContinue={(step) =>
                  (step === 1 && country !== null) ||
                  (step === 2 &&
                    averageRoomBudget !== null &&
                    averageRoomBudget >= minimumAverageRoomBudget &&
                    averageRoomBudget <= maximumAverageRoomBudget) ||
                  (step === 3 && changeFlexibility !== null)
                }
                completeButtonText="Finish setup"
                disableStepIndicators
                nextButtonProps={{ disabled: isSubmitting }}
                onFinalStepCompleted={async () => {
                  try {
                    await form.handleSubmit();
                    return form.state.isSubmitSuccessful;
                  } catch {
                    return false;
                  }
                }}
              >
                <Step>
                  <form.Field name="country">
                    {(field) => (
                      <CountryQuestion
                        value={field.state.value}
                        onChange={field.handleChange}
                      />
                    )}
                  </form.Field>
                </Step>

                <Step>
                  {country ? (
                    <form.Field name="averageRoomBudget">
                      {(field) => (
                        <BudgetQuestion
                          country={country}
                          value={field.state.value}
                          onChange={field.handleChange}
                        />
                      )}
                    </form.Field>
                  ) : null}
                </Step>

                <Step>
                  <form.Field name="changeFlexibility">
                    {(field) => (
                      <ChangeFlexibilityQuestion
                        value={field.state.value}
                        onChange={field.handleChange}
                      />
                    )}
                  </form.Field>
                  {typeof submitError === 'string' ? (
                    <p
                      className="mt-4 rounded-lg border border-destructive/25 bg-destructive/10 px-3 py-2 text-xs text-destructive"
                      role="alert"
                    >
                      {submitError}
                    </p>
                  ) : null}
                </Step>
              </Stepper>
            )}
          </form.Subscribe>
        </form>
      </div>
    </main>
  );
}
