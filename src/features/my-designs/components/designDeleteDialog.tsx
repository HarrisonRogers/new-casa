import { useState } from 'react';
import { useForm } from '@tanstack/react-form-start';
import { useMutation } from 'convex/react';
import { usePostHog } from 'posthog-js/react';
import { LoaderCircle, Trash2 } from 'lucide-react';
import { z } from 'zod';

import { api } from '../../../../convex/_generated/api';
import type { Id } from '../../../../convex/_generated/dataModel';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/animate-ui/components/radix/alert-dialog';
import { buttonVariants } from '@/components/animate-ui/components/buttons/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/components/ui/toast';
import { createSubmitErrorMap, getSubmitErrorMessage } from '@/lib/formError';
import { cn } from '@/lib/utils';

type DesignDeleteDialogProps = {
  designId: Id<'designs'>;
  designTitle: string;
  open?: boolean;
  showTrigger?: boolean;
  onDeleted?: () => void;
  onOpenChange?: (open: boolean) => void;
};

const requiredConfirmation = 'delete';
const deleteConfirmationSchema = z.object({
  confirmation: z.literal(requiredConfirmation),
});

export function DesignDeleteDialog({
  designId,
  designTitle,
  open,
  showTrigger = true,
  onDeleted,
  onOpenChange,
}: DesignDeleteDialogProps) {
  const deleteDesign = useMutation(api.designs.mutations.deleteDesign.remove);
  const posthog = usePostHog();
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isOpen = open ?? internalIsOpen;

  function setIsOpen(nextIsOpen: boolean) {
    setInternalIsOpen(nextIsOpen);
    onOpenChange?.(nextIsOpen);
  }

  const form = useForm({
    defaultValues: {
      confirmation: '',
    },
    validators: {
      onChange: deleteConfirmationSchema,
      onSubmit: deleteConfirmationSchema,
    },
    onSubmit: async ({ value, formApi }) => {
      const confirmation = deleteConfirmationSchema.parse(value).confirmation;

      try {
        await deleteDesign({ designId, confirmation });
        posthog.capture('design_deleted');
        setIsOpen(false);
        formApi.reset();
        toast.add({
          id: `design-deleted-${designId}`,
          title: 'Design deleted',
          description: `${designTitle} was deleted. All versions and their files are being removed.`,
          type: 'success',
        });
        onDeleted?.();
      } catch (caughtError) {
        formApi.setErrorMap(
          createSubmitErrorMap(
            caughtError,
            'We could not delete this design. Please try again.',
          ),
        );
        throw caughtError;
      }
    },
  });

  function handleOpenChange(nextIsOpen: boolean) {
    if (form.state.isSubmitting) {
      return;
    }

    setIsOpen(nextIsOpen);

    if (!nextIsOpen) {
      form.reset();
    }
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={handleOpenChange}>
      {showTrigger ? (
        <AlertDialogTrigger
          aria-label={`Delete ${designTitle}`}
          className={cn(
            buttonVariants({ variant: 'destructive', size: 'sm' }),
            'rounded-full',
          )}
          title={`Delete ${designTitle}`}
        >
          <Trash2 />
          Delete design
        </AlertDialogTrigger>
      ) : null}

      <AlertDialogContent>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void form.handleSubmit();
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this design?</AlertDialogTitle>
            <AlertDialogDescription className="leading-6">
              This permanently deletes the entire design containing “
              {designTitle}”, including the original version, all refinements,
              their images, the uploaded space photo, and any flythrough videos.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="mt-5">
            <label
              className="text-sm font-medium text-foreground"
              htmlFor={`delete-design-${designId}`}
            >
              Type <span className="font-semibold">"delete"</span> to confirm
            </label>
            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <form.Field name="confirmation">
                  {(field) => (
                    <Input
                      id={`delete-design-${designId}`}
                      autoComplete="off"
                      autoFocus
                      disabled={isSubmitting}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.currentTarget.value)
                      }
                      placeholder="delete"
                      spellCheck={false}
                      value={field.state.value}
                      className="mt-1"
                    />
                  )}
                </form.Field>
              )}
            </form.Subscribe>
          </div>

          <form.Subscribe
            selector={(state) =>
              [
                state.values.confirmation === requiredConfirmation,
                state.isSubmitting,
                getSubmitErrorMessage(state.errorMap.onSubmit),
              ] as const
            }
          >
            {([isConfirmed, isSubmitting, submitError]) => (
              <>
                {submitError ? (
                  <p className="mt-2 text-sm text-destructive" role="alert">
                    {submitError}
                  </p>
                ) : null}

                <AlertDialogFooter className="mt-6">
                  <AlertDialogCancel disabled={isSubmitting} type="button">
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    className={buttonVariants({ variant: 'destructive' })}
                    disabled={!isConfirmed || isSubmitting}
                    onClick={(event) => {
                      event.preventDefault();
                      void form.handleSubmit();
                    }}
                    type="button"
                  >
                    {isSubmitting ? (
                      <>
                        <LoaderCircle className="animate-spin" />
                        Deleting…
                      </>
                    ) : (
                      <>
                        <Trash2 />
                        Delete design
                      </>
                    )}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </>
            )}
          </form.Subscribe>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
