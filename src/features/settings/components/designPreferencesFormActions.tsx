import { LoaderCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';

type DesignPreferencesFormActionsProps = {
  canSubmit: boolean;
  isDefaultValue: boolean;
  isSubmitting: boolean;
  submitError: string | null;
};

export function DesignPreferencesFormActions({
  canSubmit,
  isDefaultValue,
  isSubmitting,
  submitError,
}: DesignPreferencesFormActionsProps) {
  return (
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
          {isSubmitting ? <LoaderCircle className="animate-spin" /> : null}
          {isSubmitting ? 'Saving…' : 'Save changes'}
        </Button>
      </div>
    </>
  );
}
