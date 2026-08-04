'use client';

import { InputGroup } from '@/components/ui/inputGroup';
import { cn } from '@/lib/utils';
import { type FileUIPart } from 'ai';
import {
  type ChangeEventHandler,
  type FormEvent,
  type FormEventHandler,
  type HTMLAttributes,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from 'react';

import {
  PromptInputAttachmentsContext,
  usePromptInputController,
} from './promptInputContext';

type PromptInputErrorCode = 'max_files' | 'max_file_size' | 'accept';

export interface PromptInputMessage {
  text: string;
  files: FileUIPart[];
}

export type PromptInputProps = Omit<
  HTMLAttributes<HTMLFormElement>,
  'onSubmit' | 'onError'
> & {
  accept?: string;
  multiple?: boolean;
  globalDrop?: boolean;
  maxFiles?: number;
  maxFileSize?: number;
  onError?: (error: { code: PromptInputErrorCode; message: string }) => void;
  onSubmit: (
    message: PromptInputMessage,
    event: FormEvent<HTMLFormElement>,
  ) => void | Promise<void>;
};

async function convertBlobUrlToDataUrl(url: string) {
  const response = await fetch(url);
  const blob = await response.blob();

  // FileReader is callback-based, so the promise bridges it into submission.
  // oxlint-disable-next-line eslint-plugin-promise(avoid-new)
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    // oxlint-disable-next-line eslint-plugin-unicorn(prefer-add-event-listener)
    reader.onloadend = () => resolve(reader.result as string);
    // oxlint-disable-next-line eslint-plugin-unicorn(prefer-add-event-listener)
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export function PromptInput({
  className,
  accept,
  multiple,
  globalDrop = false,
  maxFiles,
  maxFileSize,
  onError,
  onSubmit,
  children,
  ...props
}: PromptInputProps) {
  const controller = usePromptInputController();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const { attachments } = controller;

  const add = useCallback(
    (fileList: File[] | FileList) => {
      const incoming = [...fileList];
      const accepted = accept
        ? incoming.filter((file) =>
            accept.split(',').some((entry) => {
              const pattern = entry.trim();
              return pattern.endsWith('/*')
                ? file.type.startsWith(pattern.slice(0, -1))
                : file.type === pattern;
            }),
          )
        : incoming;

      if (incoming.length > 0 && accepted.length === 0) {
        onError?.({
          code: 'accept',
          message: 'No files match the accepted types.',
        });
        return;
      }

      const withinSize = maxFileSize
        ? accepted.filter((file) => file.size <= maxFileSize)
        : accepted;

      if (accepted.length > 0 && withinSize.length === 0) {
        onError?.({
          code: 'max_file_size',
          message: 'All files exceed the maximum size.',
        });
        return;
      }

      const capacity =
        typeof maxFiles === 'number'
          ? Math.max(0, maxFiles - attachments.files.length)
          : withinSize.length;
      const filesToAdd = withinSize.slice(0, capacity);

      if (withinSize.length > capacity) {
        onError?.({
          code: 'max_files',
          message: 'Too many files. Some were not added.',
        });
      }

      if (filesToAdd.length > 0) {
        attachments.add(filesToAdd);
      }
    },
    [accept, attachments, maxFileSize, maxFiles, onError],
  );

  useEffect(() => {
    controller.registerFileInput(inputRef.current);
    return () => controller.registerFileInput(null);
  }, [controller.registerFileInput]);

  useEffect(() => {
    const target = globalDrop ? document : formRef.current;
    if (!target) {
      return;
    }

    const handleDragOver: EventListener = (event) => {
      const dragEvent = event as DragEvent;
      if (dragEvent.dataTransfer?.types.includes('Files')) {
        dragEvent.preventDefault();
      }
    };
    const handleDrop: EventListener = (event) => {
      const dragEvent = event as DragEvent;
      if (!dragEvent.dataTransfer?.types.includes('Files')) {
        return;
      }

      dragEvent.preventDefault();
      if (dragEvent.dataTransfer.files.length > 0) {
        add(dragEvent.dataTransfer.files);
      }
    };

    target.addEventListener('dragover', handleDragOver);
    target.addEventListener('drop', handleDrop);
    return () => {
      target.removeEventListener('dragover', handleDragOver);
      target.removeEventListener('drop', handleDrop);
    };
  }, [add, globalDrop]);

  const handleChange: ChangeEventHandler<HTMLInputElement> = useCallback(
    (event) => {
      if (event.currentTarget.files) {
        add(event.currentTarget.files);
      }
      event.currentTarget.value = '';
    },
    [add],
  );

  const validatedAttachments = useMemo(
    () => ({
      ...attachments,
      add,
      fileInputRef: inputRef,
    }),
    [add, attachments],
  );

  const handleSubmit: FormEventHandler<HTMLFormElement> = useCallback(
    async (event) => {
      event.preventDefault();

      try {
        const files = await Promise.all(
          attachments.files.map(async ({ id: _id, ...file }) => ({
            ...file,
            url: file.url.startsWith('blob:')
              ? await convertBlobUrlToDataUrl(file.url)
              : file.url,
          })),
        );

        await onSubmit({ files, text: controller.textInput.value }, event);
        attachments.clear();
        controller.textInput.clear();
      } catch {
        // Preserve the draft and attachments so the user can retry.
      }
    },
    [attachments, controller.textInput, onSubmit],
  );

  return (
    <PromptInputAttachmentsContext.Provider value={validatedAttachments}>
      <input
        accept={accept}
        aria-label="Upload files"
        className="hidden"
        multiple={multiple}
        onChange={handleChange}
        ref={inputRef}
        title="Upload files"
        type="file"
      />
      <form
        className={cn('w-full', className)}
        onSubmit={handleSubmit}
        ref={formRef}
        {...props}
      >
        <InputGroup className="overflow-hidden">{children}</InputGroup>
      </form>
    </PromptInputAttachmentsContext.Provider>
  );
}

export {
  PromptInputProvider,
  usePromptInputAttachments,
  usePromptInputController,
} from './promptInputContext';
export {
  PromptInputButton,
  PromptInputFooter,
  PromptInputHeader,
  PromptInputSubmit,
  PromptInputTools,
} from './promptInputControls';
export { PromptInputTextarea } from './promptInputTextarea';
