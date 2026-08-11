'use client';

import { InputGroup } from '@/components/ui/inputGroup';
import { cn } from '@/lib/utils';
import { type FileUIPart } from 'ai';
import { nanoid } from 'nanoid';
import {
  type ChangeEventHandler,
  type FormEventHandler,
  type HTMLAttributes,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from 'react';

type PromptInputErrorCode = 'max_files' | 'max_file_size' | 'accept';

export type PromptInputAttachment = FileUIPart & { id: string };

export interface PromptInputAttachments {
  files: PromptInputAttachment[];
  add: (files: File[] | FileList) => void;
  remove: (id: string) => void;
  openFileDialog: () => void;
}

export type PromptInputProps = Omit<
  HTMLAttributes<HTMLFormElement>,
  'children' | 'onSubmit' | 'onError'
> & {
  accept?: string;
  multiple?: boolean;
  globalDrop?: boolean;
  maxFiles?: number;
  maxFileSize?: number;
  files: PromptInputAttachment[];
  onFilesChange: (files: PromptInputAttachment[]) => void;
  onError?: (error: { code: PromptInputErrorCode; message: string }) => void;
  onSubmit: FormEventHandler<HTMLFormElement>;
  children: ReactNode | ((attachments: PromptInputAttachments) => ReactNode);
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

export async function preparePromptInputFiles(
  files: PromptInputAttachment[],
): Promise<FileUIPart[]> {
  return Promise.all(
    files.map(async ({ id: _id, ...file }) => ({
      ...file,
      url: file.url.startsWith('blob:')
        ? await convertBlobUrlToDataUrl(file.url)
        : file.url,
    })),
  );
}

export function PromptInput({
  className,
  accept,
  multiple,
  globalDrop = false,
  maxFiles,
  maxFileSize,
  files,
  onFilesChange,
  onError,
  onSubmit,
  children,
  ...props
}: PromptInputProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const ownedBlobUrlsRef = useRef(new Set<string>());

  useEffect(() => {
    const activeUrls = new Set(files.map((file) => file.url));

    for (const url of ownedBlobUrlsRef.current) {
      if (!activeUrls.has(url)) {
        URL.revokeObjectURL(url);
        ownedBlobUrlsRef.current.delete(url);
      }
    }
  }, [files]);

  useEffect(
    () => () => {
      for (const url of ownedBlobUrlsRef.current) {
        URL.revokeObjectURL(url);
      }
    },
    [],
  );

  const addFiles = useCallback(
    (incoming: File[] | FileList) => {
      const addedFiles = [...incoming].map((file) => {
        const url = URL.createObjectURL(file);
        ownedBlobUrlsRef.current.add(url);

        return {
          filename: file.name,
          id: nanoid(),
          mediaType: file.type,
          type: 'file' as const,
          url,
        };
      });

      onFilesChange([...files, ...addedFiles]);
    },
    [files, onFilesChange],
  );

  const removeFile = useCallback(
    (id: string) => {
      onFilesChange(files.filter((file) => file.id !== id));
    },
    [files, onFilesChange],
  );

  const attachments = useMemo<PromptInputAttachments>(
    () => ({
      add: addFiles,
      files,
      openFileDialog: () => inputRef.current?.click(),
      remove: removeFile,
    }),
    [addFiles, files, removeFile],
  );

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
          ? Math.max(0, maxFiles - files.length)
          : withinSize.length;
      const filesToAdd = withinSize.slice(0, capacity);

      if (withinSize.length > capacity) {
        onError?.({
          code: 'max_files',
          message: 'Too many files. Some were not added.',
        });
      }

      if (filesToAdd.length > 0) {
        addFiles(filesToAdd);
      }
    },
    [accept, addFiles, files.length, maxFileSize, maxFiles, onError],
  );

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
    }),
    [add, attachments],
  );

  const handleSubmit: FormEventHandler<HTMLFormElement> = useCallback(
    (event) => {
      event.preventDefault();
      onSubmit(event);
    },
    [onSubmit],
  );

  return (
    <>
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
        <InputGroup className="overflow-hidden">
          {typeof children === 'function'
            ? children(validatedAttachments)
            : children}
        </InputGroup>
      </form>
    </>
  );
}

export {
  PromptInputButton,
  PromptInputFooter,
  PromptInputHeader,
  PromptInputSubmit,
  PromptInputTools,
} from './promptInputControls';
export { PromptInputTextarea } from './promptInputTextarea';
