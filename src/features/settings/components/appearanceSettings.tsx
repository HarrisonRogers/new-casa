import { useEffect } from 'react';
import { useForm } from '@tanstack/react-form-start';
import { Monitor, Moon, Sun } from 'lucide-react';

import { useTheme } from '@/providers/themeProvider';
import {
  appearanceSchema,
  getAppearanceDefaultValues,
} from '../appearanceSchema';

const themeOptions = [
  { value: 'system', label: 'Match system', icon: Monitor },
  { value: 'dark', label: 'Dark mode', icon: Moon },
  { value: 'light', label: 'Light mode', icon: Sun },
] as const;

export function AppearanceSettings() {
  const { theme, setTheme } = useTheme();
  const form = useForm({
    defaultValues: getAppearanceDefaultValues(theme),
    validators: {
      onChange: appearanceSchema,
      onSubmit: appearanceSchema,
    },
    onSubmit: ({ value }) => {
      const preferences = appearanceSchema.parse(value);
      setTheme(preferences.theme);
    },
  });

  useEffect(() => {
    form.reset(getAppearanceDefaultValues(theme));
  }, [form, theme]);

  return (
    <form
      className="border-b border-border p-6 sm:p-8"
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <h2 className="font-heading text-xl font-semibold tracking-tight text-foreground">
        Appearance
      </h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Choose your look. Your preference is saved in this browser.
      </p>
      <form.Field name="theme">
        {(field) => (
          <fieldset className="mt-6 flex flex-wrap items-center justify-between gap-6">
            <legend className="sr-only">Color theme</legend>
            <div>
              <p className="text-sm font-medium text-foreground">Theme</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Match your system, or choose dark or light.
              </p>
            </div>
            <div className="inline-flex shrink-0 gap-1 rounded-lg border border-border bg-muted p-1">
              {themeOptions.map(({ value, label, icon: Icon }) => (
                <label
                  key={value}
                  className="relative cursor-pointer"
                  title={label}
                >
                  <input
                    type="radio"
                    name={field.name}
                    value={value}
                    checked={field.state.value === value}
                    onBlur={field.handleBlur}
                    onChange={() => {
                      field.handleChange(value);
                      void form.handleSubmit();
                    }}
                    className="peer sr-only"
                  />
                  <span className="flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground peer-checked:bg-background peer-checked:text-foreground peer-checked:shadow-sm peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-muted">
                    <Icon className="size-4" aria-hidden="true" />
                    <span className="sr-only">{label}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
      </form.Field>
    </form>
  );
}
