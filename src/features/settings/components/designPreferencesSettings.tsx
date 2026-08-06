import { useRef } from 'react';
import { useForm } from '@tanstack/react-form-start';
import { useMutation, useQuery } from 'convex/react';
import { LoaderCircle } from 'lucide-react';

import { api } from '../../../../convex/_generated/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from '@/components/ui/toast';
import {
  changeFlexibilityOptions,
  countryOptions,
  formatBudget,
  getCurrencySymbol,
  type ChangeFlexibility,
  type Country,
} from '@/features/onboarding/onboardingOptions';
import { onboardingSchema } from '@/features/onboarding/onboardingSchema';

const budgetInputFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
});
const countrySelectItems = countryOptions.map((option) => ({
  label: option.name,
  value: option.name,
}));
const changeFlexibilitySelectItems = changeFlexibilityOptions.map((option) => ({
  label: option.title,
  value: option.id,
}));

function getErrorMessage(error: unknown) {
  if (typeof error === 'string') {
    return error;
  }

  if (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof error.message === 'string'
  ) {
    return error.message;
  }

  return null;
}

function getSubmitError(error: unknown) {
  if (typeof error === 'object' && error !== null && 'form' in error) {
    return getErrorMessage(error.form);
  }

  return getErrorMessage(error);
}

function DesignPreferencesLoading() {
  return (
    <div className="flex min-h-64 items-center justify-center">
      <LoaderCircle
        aria-label="Loading design preferences"
        className="size-5 animate-spin text-muted-foreground"
      />
    </div>
  );
}

export function DesignPreferencesSettings() {
  const currentUser = useQuery(api.users.queries.getCurrentUser.get);

  if (currentUser === undefined) {
    return <DesignPreferencesLoading />;
  }

  if (currentUser === null) {
    return (
      <div className="p-6 sm:p-8">
        <p className="text-sm text-destructive" role="alert">
          We couldn&apos;t load your design preferences. Please try again.
        </p>
      </div>
    );
  }

  return (
    <DesignPreferencesForm
      key={currentUser._id}
      defaultValues={{
        country: currentUser.country ?? null,
        averageRoomBudget: currentUser.averageRoomBudget ?? null,
        changeFlexibility: currentUser.changeFlexibility ?? null,
      }}
    />
  );
}

type DesignPreferencesFormProps = {
  defaultValues: {
    country: Country | null;
    averageRoomBudget: number | null;
    changeFlexibility: ChangeFlexibility | null;
  };
};

function DesignPreferencesForm({ defaultValues }: DesignPreferencesFormProps) {
  const selectPortalContainerRef = useRef<HTMLDivElement>(null);
  const updateDesignPreferences = useMutation(
    api.users.mutations.updateDesignPreferences.update,
  );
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
        formApi.reset(preferences);
        toast.add({
          id: 'design-preferences-saved',
          title: 'Design preferences saved',
          description:
            'Future designs will use your updated location and budget.',
          type: 'success',
        });
      } catch (caughtError) {
        const message =
          caughtError instanceof Error
            ? caughtError.message
            : 'We could not save your preferences. Please try again.';

        formApi.setErrorMap({
          onSubmit: { form: message, fields: {} },
        });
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
          form.handleSubmit();
        }}
      >
        <div className="mb-7">
          <h2 className="font-heading text-xl font-semibold tracking-tight text-foreground">
            Design preferences
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Keep product recommendations realistic for your location, budget,
            and living situation.
          </p>
        </div>

        <div className="space-y-6">
          <form.Field name="country">
            {(field) => {
              const fieldError = getErrorMessage(field.state.meta.errors[0]);

              return (
                <div>
                  <label
                    className="text-sm font-medium text-foreground"
                    htmlFor="settings-country"
                  >
                    Country
                  </label>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    Used for local retailers, product availability, and
                    currency.
                  </p>
                  <Select
                    items={countrySelectItems}
                    name={field.name}
                    onValueChange={field.handleChange}
                    value={field.state.value}
                  >
                    <SelectTrigger
                      aria-invalid={Boolean(fieldError)}
                      className="mt-2 h-10 w-full rounded-lg bg-background px-3 text-sm"
                      id="settings-country"
                    >
                      <SelectValue placeholder="Choose your country" />
                    </SelectTrigger>
                    <SelectContent
                      align="start"
                      portalContainer={selectPortalContainerRef}
                    >
                      {countryOptions.map((option) => (
                        <SelectItem key={option.name} value={option.name}>
                          {option.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldError ? (
                    <p className="mt-2 text-xs text-destructive" role="alert">
                      {fieldError}
                    </p>
                  ) : null}
                </div>
              );
            }}
          </form.Field>

          <form.Subscribe selector={(state) => state.values.country}>
            {(country) => (
              <form.Field name="averageRoomBudget">
                {(field) => {
                  const fieldError = getErrorMessage(
                    field.state.meta.errors[0],
                  );

                  return (
                    <div>
                      <label
                        className="text-sm font-medium text-foreground"
                        htmlFor="settings-average-room-budget"
                      >
                        Average room budget
                      </label>
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">
                        Your usual target for redesigning one room.
                      </p>
                      <div className="relative mt-2">
                        <span className="pointer-events-none absolute inset-y-0 left-0 flex w-11 items-center justify-center border-r border-input text-sm font-semibold text-muted-foreground">
                          {country ? getCurrencySymbol(country) : '$'}
                        </span>
                        <Input
                          aria-invalid={Boolean(fieldError)}
                          className="h-10 rounded-lg pl-14 text-sm font-medium md:text-sm"
                          id="settings-average-room-budget"
                          inputMode="numeric"
                          onChange={(event) => {
                            const digits = event.currentTarget.value.replace(
                              /\D/g,
                              '',
                            );
                            field.handleChange(
                              digits === '' ? null : Number(digits),
                            );
                          }}
                          placeholder="1,000"
                          type="text"
                          value={
                            field.state.value === null
                              ? ''
                              : budgetInputFormatter.format(field.state.value)
                          }
                        />
                      </div>
                      {fieldError ? (
                        <p
                          className="mt-2 text-xs text-destructive"
                          role="alert"
                        >
                          {fieldError}
                        </p>
                      ) : country && field.state.value ? (
                        <p className="mt-2 text-xs text-muted-foreground">
                          Design target:{' '}
                          {formatBudget(country, field.state.value)}
                        </p>
                      ) : null}
                    </div>
                  );
                }}
              </form.Field>
            )}
          </form.Subscribe>

          <form.Field name="changeFlexibility">
            {(field) => {
              const fieldError = getErrorMessage(field.state.meta.errors[0]);

              return (
                <div>
                  <label
                    className="text-sm font-medium text-foreground"
                    htmlFor="settings-change-flexibility"
                  >
                    Change flexibility
                  </label>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    Controls whether designs can include permanent room changes.
                  </p>
                  <Select
                    items={changeFlexibilitySelectItems}
                    onValueChange={field.handleChange}
                    value={field.state.value}
                  >
                    <SelectTrigger
                      aria-invalid={Boolean(fieldError)}
                      className="mt-2 h-10 w-full rounded-lg bg-background px-3 text-sm"
                      id="settings-change-flexibility"
                    >
                      <SelectValue placeholder="Choose how much can change" />
                    </SelectTrigger>
                    <SelectContent
                      align="start"
                      portalContainer={selectPortalContainerRef}
                    >
                      {changeFlexibilityOptions.map((option) => (
                        <SelectItem key={option.id} value={option.id}>
                          {option.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldError ? (
                    <p className="mt-2 text-xs text-destructive" role="alert">
                      {fieldError}
                    </p>
                  ) : null}
                </div>
              );
            }}
          </form.Field>
        </div>

        <form.Subscribe
          selector={(state) =>
            [
              state.isDefaultValue,
              state.isSubmitting,
              state.canSubmit,
              getSubmitError(state.errorMap.onSubmit),
            ] as const
          }
        >
          {([isDefaultValue, isSubmitting, canSubmit, submitError]) => (
            <>
              {submitError ? (
                <p
                  className="mt-6 rounded-lg border border-destructive/25 bg-destructive/10 px-3 py-2 text-xs leading-5 text-destructive"
                  role="alert"
                >
                  {submitError}
                </p>
              ) : null}

              <div className="mt-7 flex justify-end border-t border-border pt-5">
                <Button
                  disabled={isDefaultValue || isSubmitting || !canSubmit}
                  type="submit"
                >
                  {isSubmitting ? (
                    <LoaderCircle className="animate-spin" />
                  ) : null}
                  {isSubmitting ? 'Saving…' : 'Save changes'}
                </Button>
              </div>
            </>
          )}
        </form.Subscribe>
      </form>
    </div>
  );
}
