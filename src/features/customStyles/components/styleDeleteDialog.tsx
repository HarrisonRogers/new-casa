import { useRef, useState } from 'react';
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogPopup,
  DialogTitle,
  DialogTrigger,
} from '@/components/animate-ui/components/base/dialog';
import { Button, buttonVariants } from '@/components/ui/button';
import { styleErrorMessage } from '../useInspirationAnalysis';

export function StyleDeleteDialog({
  styleName,
  deleting,
  onDelete,
}: {
  styleName: string;
  deleting: boolean;
  onDelete: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string>();
  const cancelRef = useRef<HTMLButtonElement>(null);

  async function confirmDelete() {
    if (deleting) return;
    setError(undefined);
    try {
      await onDelete();
      setOpen(false);
    } catch (caught) {
      setError(
        styleErrorMessage(caught, 'Could not delete this style. Try again.'),
      );
    }
  }

  return (
    <Dialog
      open={open}
      disablePointerDismissal={deleting}
      onOpenChange={(nextOpen, details) => {
        if (deleting) {
          details.cancel();
          return;
        }
        setOpen(nextOpen);
        setError(undefined);
      }}
    >
      <DialogTrigger
        type="button"
        disabled={deleting}
        className={buttonVariants({ variant: 'ghost', size: 'sm' })}
        aria-label={`Delete ${styleName}`}
      >
        Delete
      </DialogTrigger>
      <DialogPopup
        initialFocus={cancelRef}
        showCloseButton={false}
        className="rounded-2xl sm:max-w-sm"
        aria-busy={deleting}
      >
        <div className="flex flex-col gap-2 text-center sm:text-left">
          <DialogTitle>Delete this style?</DialogTitle>
          <DialogDescription className="break-words leading-6">
            “{styleName}” will be permanently removed from My styles. Existing
            designs will keep their saved style details. This cannot be undone.
          </DialogDescription>
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <DialogClose
            ref={cancelRef}
            type="button"
            disabled={deleting}
            className={buttonVariants({ variant: 'outline' })}
          >
            Cancel
          </DialogClose>
          <Button
            type="button"
            disabled={deleting}
            variant="destructive"
            onClick={() => void confirmDelete()}
          >
            {deleting ? 'Deleting…' : 'Delete style'}
          </Button>
        </div>
      </DialogPopup>
    </Dialog>
  );
}
