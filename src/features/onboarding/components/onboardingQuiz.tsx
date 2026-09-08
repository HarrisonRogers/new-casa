import { useForm } from '@tanstack/react-form-start';
import { useMutation } from 'convex/react';

import { api } from '../../../../convex/_generated/api';
import Stepper, { Step } from '@/components/stepper';
import {
  maximumAverageRoomBudget,
  minimumAverageRoomBudget,
} from '@/features/onboarding/onboardingOptions';
import {
  onboardingDefaultValues,
  onboardingSchema,
} from '@/features/onboarding/onboardingSchema';
import { createSubmitErrorMap, getSubmitErrorMessage } from '@/lib/formError';
import { BudgetQuestion } from './budgetQuestion';
import { ChangeFlexibilityQuestion } from './changeFlexibilityQuestion';
import { CountryQuestion } from './countryQuestion';

export function OnboardingQuiz() {
  const completeOnboarding = useMutation(
    api.users.mutations.completeOnboarding.complete,
  );
  const form = useForm({
    defaultValues: onboardingDefaultValues,
    validators: {
      onSubmit: onboardingSchema,
    },
    onSubmit: async ({ value, formApi }) => {
      const answers = onboardingSchema.parse(value);

      try {
        await completeOnboarding(answers);
      } catch (caughtError) {
        formApi.setErrorMap(
          createSubmitErrorMap(
            caughtError,
            'We could not save your answers. Please try again.',
          ),
        );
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
        <header className="mb-8 flex items-center justify-center py-2 sm:mb-10">
          <div className="flex items-center gap-3 sm:gap-4">
            <img
              alt=""
              className="size-12 shrink-0 object-contain sm:size-14"
              height={56}
              src="/newCasaLogoWebsiteColors.png"
              width={56}
            />
            <span className="font-heading text-2xl font-semibold tracking-wide text-foreground sm:text-3xl">
              NewCasa
            </span>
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
                getSubmitErrorMessage(state.errorMap.onSubmit),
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
