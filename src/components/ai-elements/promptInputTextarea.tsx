'use client';

import { InputGroupTextarea } from '@/components/ui/inputGroup';
import { cn } from '@/lib/utils';
import {
  type ClipboardEventHandler,
  type ComponentProps,
  type KeyboardEventHandler,
  useCallback,
  useState,
} from 'react';

import { type PromptInputAttachments } from './promptInput';

type PromptInputTextareaProps = ComponentProps<typeof InputGroupTextarea> & {
  attachments: Pick<PromptInputAttachments, 'add' | 'files' | 'remove'>;
};

export function PromptInputTextarea({
  attachments,
  onChange,
  onKeyDown,
  className,
  placeholder = 'What would you like to know?',
  ...props
}: PromptInputTextareaProps) {
  const [isComposing, setIsComposing] = useState(false);

  const handleKeyDown: KeyboardEventHandler<HTMLTextAreaElement> = useCallback(
    (event) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) {
        return;
      }

      if (
        event.key === 'Enter' &&
        !event.shiftKey &&
        !isComposing &&
        !event.nativeEvent.isComposing
      ) {
        event.preventDefault();
        const submitButton = event.currentTarget.form?.querySelector(
          'button[type="submit"]',
        ) as HTMLButtonElement | null;
        if (submitButton && !submitButton.disabled) {
          event.currentTarget.form?.requestSubmit(submitButton);
        }
      }

      if (
        event.key === 'Backspace' &&
        event.currentTarget.value === '' &&
        attachments.files.length > 0
      ) {
        event.preventDefault();
        const lastAttachment = attachments.files.at(-1);
        if (lastAttachment) {
          attachments.remove(lastAttachment.id);
        }
      }
    },
    [attachments, isComposing, onKeyDown],
  );

  const handlePaste: ClipboardEventHandler<HTMLTextAreaElement> = useCallback(
    (event) => {
      const files = [...event.clipboardData.items]
        .filter((item) => item.kind === 'file')
        .map((item) => item.getAsFile())
        .filter((file): file is File => file !== null);

      if (files.length > 0) {
        event.preventDefault();
        attachments.add(files);
      }
    },
    [attachments],
  );

  return (
    <InputGroupTextarea
      className={cn('field-sizing-content max-h-48 min-h-16', className)}
      name="message"
      onChange={onChange}
      onCompositionEnd={() => setIsComposing(false)}
      onCompositionStart={() => setIsComposing(true)}
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
      placeholder={placeholder}
      {...props}
    />
  );
}
