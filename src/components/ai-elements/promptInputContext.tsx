'use client';

import { type FileUIPart } from 'ai';
import { nanoid } from 'nanoid';
import {
  type PropsWithChildren,
  type RefObject,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

type PromptInputAttachment = FileUIPart & { id: string };

interface AttachmentsContext {
  files: PromptInputAttachment[];
  add: (files: File[] | FileList) => void;
  remove: (id: string) => void;
  clear: () => void;
  openFileDialog: () => void;
  fileInputRef: RefObject<HTMLInputElement | null>;
}

interface TextInputContext {
  value: string;
  setInput: (value: string) => void;
  clear: () => void;
}

interface PromptInputController {
  textInput: TextInputContext;
  attachments: AttachmentsContext;
  registerFileInput: (element: HTMLInputElement | null) => void;
}

const PromptInputControllerContext =
  createContext<PromptInputController | null>(null);

export const PromptInputAttachmentsContext =
  createContext<AttachmentsContext | null>(null);

export function usePromptInputController() {
  const context = useContext(PromptInputControllerContext);
  if (!context) {
    throw new Error(
      'usePromptInputController must be used within a PromptInputProvider',
    );
  }
  return context;
}

export function usePromptInputAttachments() {
  const context = useContext(PromptInputAttachmentsContext);
  if (!context) {
    throw new Error(
      'usePromptInputAttachments must be used within a PromptInputProvider',
    );
  }
  return context;
}

type PromptInputProviderProps = PropsWithChildren<{
  initialInput?: string;
}>;

export function PromptInputProvider({
  initialInput = '',
  children,
}: PromptInputProviderProps) {
  const [input, setInput] = useState(initialInput);
  const [files, setFiles] = useState<PromptInputAttachment[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const filesRef = useRef(files);

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  useEffect(
    () => () => {
      for (const file of filesRef.current) {
        URL.revokeObjectURL(file.url);
      }
    },
    [],
  );

  const add = useCallback((incoming: File[] | FileList) => {
    setFiles((current) => [
      ...current,
      ...[...incoming].map((file) => ({
        filename: file.name,
        id: nanoid(),
        mediaType: file.type,
        type: 'file' as const,
        url: URL.createObjectURL(file),
      })),
    ]);
  }, []);

  const remove = useCallback((id: string) => {
    setFiles((current) => {
      const removed = current.find((file) => file.id === id);
      if (removed) {
        URL.revokeObjectURL(removed.url);
      }
      return current.filter((file) => file.id !== id);
    });
  }, []);

  const clear = useCallback(() => {
    setFiles((current) => {
      for (const file of current) {
        URL.revokeObjectURL(file.url);
      }
      return [];
    });
  }, []);

  const registerFileInput = useCallback((element: HTMLInputElement | null) => {
    fileInputRef.current = element;
  }, []);

  const attachments = useMemo<AttachmentsContext>(
    () => ({
      add,
      clear,
      fileInputRef,
      files,
      openFileDialog: () => fileInputRef.current?.click(),
      remove,
    }),
    [add, clear, files, remove],
  );

  const textInput = useMemo<TextInputContext>(
    () => ({
      clear: () => setInput(''),
      setInput,
      value: input,
    }),
    [input],
  );

  const controller = useMemo<PromptInputController>(
    () => ({ attachments, registerFileInput, textInput }),
    [attachments, registerFileInput, textInput],
  );

  return (
    <PromptInputControllerContext.Provider value={controller}>
      <PromptInputAttachmentsContext.Provider value={attachments}>
        {children}
      </PromptInputAttachmentsContext.Provider>
    </PromptInputControllerContext.Provider>
  );
}
