import type { ClipboardEventHandler, ReactNode } from 'react';
import {
  Dialog,
  DialogPopup,
} from '@/components/animate-ui/components/base/dialog';

export function StyleDialog({
  children,
  open,
  busy,
  onClose,
  onClosed,
  onPaste,
}: {
  children: ReactNode;
  open: boolean;
  busy: boolean;
  onClose: () => void;
  onClosed: () => void;
  onPaste?: ClipboardEventHandler<HTMLDivElement>;
}) {
  return (
    <Dialog
      open={open}
      disablePointerDismissal={busy}
      onOpenChange={(nextOpen, details) => {
        if (nextOpen) return;
        if (busy) {
          details.cancel();
          return;
        }
        onClose();
      }}
      onExitComplete={onClosed}
    >
      <DialogPopup
        onPaste={onPaste}
        showCloseButton={false}
        className="block max-h-[90svh] w-[95vw] max-w-xl overflow-y-auto rounded-2xl p-5 text-foreground sm:max-w-xl sm:p-8"
      >
        {children}
      </DialogPopup>
    </Dialog>
  );
}
