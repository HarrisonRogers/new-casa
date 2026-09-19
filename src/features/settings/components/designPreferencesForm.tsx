import { useRef } from 'react';
import { useForm } from '@tanstack/react-form-start';
import { useMutation } from 'convex/react';
import { usePostHog } from 'posthog-js/react';

import { api } from '../../../../convex/_generated/api';
import { toast } from '@/components/ui/toast';
import type {
  ChangeFlexibility,
  Country,
} from '@/features/onboarding/onboardingOptions';
import { onboardingSchema } from '@/features/onboarding/onboardingSchema';
import {
  createSubmitErrorMap,
  getErrorMessage,
  getSubmitErrorMessage,
} from '@/lib/formError';
import { AverageRoomBudgetField } from './averageRoomBudgetField';
import { ChangeFlexibilityField } from './changeFlexibilityField';
import { CountryPreferenceField } from './countryPreferenceField';
import { DesignPreferencesFormActions } from './designPreferencesFormActions';

type DesignPreferencesFormProps = {
  defaultValues: {
    country: Country | null;
    averageRoomBudget: number | null;
    changeFlexibility: ChangeFlexibility | null;
  };
};

export function DesignPreferencesForm({
  defaultValues,
}: DesignPreferencesFormProps) {
  const selectPortalContainerRef = useRef<HTMLDivElement>(null);
  const updateDesignPreferences = useMutation(
    api.users.mutations.updateDesignPreferences.update,
  );
  const posthog = usePostHog();
  const form = useForm({
    defaultValues,
    validators: {
      onChange: onboardingSchema,
      onSubmit: onboardingSchema,
    },
    onSubmit: async ({ value, formApi }) => {
      const preferences = onboardingSchema.parse(value);

      try {
        await updateDesignPreferences(preferences);
        posthog.capture('design_preferences_saved', {
          change_flexibility: preferences.changeFlexibility,
        });
        formApi.reset(preferences);
        toast.add({
          id: 'design-preferences-saved',
          title: 'Design preferences saved',
          description:
            'Future designs will use your updated location and budget.',
          type: 'success',
        });
      } catch (caughtError) {
        formApi.setErrorMap(
          createSubmitErrorMap(
            caughtError,
            'We could not save your preferences. Please try again.',
          ),
        );
        throw caughtError;
      }
    },
  });

  return (
    <div ref={selectPortalContainerRef} className="w-full">
      <form
        className="w-full p-6 sm:p-8"
        onSubmit={(event) => {
          event.preventDefault();
          void form.handleSubmit();
        }}
      >
        <div className="mb-7">
          <h2 className="font-heading text-xl font-semibold tracking-tight text-foreground">
            Design preferences
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Keep future designs aligned with your location, budget, and living
            situation.
          </p>
        </div>

        <div className="space-y-6">
          <form.Field name="country">
            {(field) => (
              <CountryPreferenceField
                error={getErrorMessage(field.state.meta.errors[0])}
                name={field.name}
                onChange={field.handleChange}
                portalContainerRef={selectPortalContainerRef}
                value={field.state.value}
              />
            )}
          </form.Field>

          <form.Subscribe selector={(state) => state.values.country}>
            {(country) => (
              <form.Field name="averageRoomBudget">
                {(field) => (
                  <AverageRoomBudgetField
                    country={country}
                    error={getErrorMessage(field.state.meta.errors[0])}
                    onChange={field.handleChange}
                    value={field.state.value}
                  />
                )}
              </form.Field>
            )}
          </form.Subscribe>

          <form.Field name="changeFlexibility">
            {(field) => (
              <ChangeFlexibilityField
                error={getErrorMessage(field.state.meta.errors[0])}
                onChange={field.handleChange}
                portalContainerRef={selectPortalContainerRef}
                value={field.state.value}
              />
            )}
          </form.Field>
        </div>

        <form.Subscribe
          selector={(state) =>
            [
              state.isDefaultValue,
              state.isSubmitting,
              state.canSubmit,
              getSubmitErrorMessage(state.errorMap.onSubmit),
            ] as const
          }
        >
          {([isDefaultValue, isSubmitting, canSubmit, submitError]) => (
            <DesignPreferencesFormActions
              canSubmit={canSubmit}
              isDefaultValue={isDefaultValue}
              isSubmitting={isSubmitting}
              submitError={submitError}
            />
          )}
        </form.Subscribe>
      </form>
    </div>
  );
}
