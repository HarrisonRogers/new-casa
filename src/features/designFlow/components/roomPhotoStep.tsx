import { useCallback, useEffect, useRef, useState } from 'react';
import { CircleAlert, ImagePlus, LoaderCircle, Upload, X } from 'lucide-react';
import { nanoid } from 'nanoid';

import { Button } from '@/components/ui/button';
import type { RoomPhoto } from '@/features/designFlow/designFlowSchema';
import type { RoomPhotoValidationStatus } from '@/features/designFlow/roomPhotoValidation';
import { cn } from '@/lib/utils';
import { maximumOriginalImageBytes } from '../../../../shared/designJobRequest';
import { useIsMobile } from '@/hooks/useMobile';

const acceptedImageTypes = ['image/jpeg', 'image/png', 'image/webp'] as const;
const photoAreaClassName =
  'h-80 sm:h-96 lg:h-[clamp(28rem,calc(100dvh-21rem),64rem)]';

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve(String(reader.result)));
    reader.addEventListener('error', () => reject(reader.error));
    reader.readAsDataURL(file);
  });
}

function isAcceptedImageType(
  mediaType: string,
): mediaType is RoomPhoto['mediaType'] {
  return acceptedImageTypes.some((accepted) => accepted === mediaType);
}

interface RoomPhotoStepProps {
  photo: RoomPhoto | null;
  validationError?: string;
  validationStatus: RoomPhotoValidationStatus;
  onChange: (photo: RoomPhoto | null) => void;
}

interface PhotoValidationErrorOverlayProps {
  error: string;
  status: 'invalid' | 'error';
  onChooseAnotherPhoto: () => void;
}

function PhotoValidationErrorOverlay({
  error,
  status,
  onChooseAnotherPhoto,
}: PhotoValidationErrorOverlayProps) {
  return (
    <button
      className="group absolute inset-0 z-30 flex cursor-pointer items-center justify-center bg-red-950/45 px-6 text-center text-white backdrop-blur-[1px] transition-colors hover:bg-red-950/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/80"
      onClick={onChooseAnotherPhoto}
      type="button"
    >
      <span
        aria-live="assertive"
        className="flex max-w-lg flex-col items-center"
        role="alert"
      >
        <span className="flex size-14 items-center justify-center rounded-full border border-white/20 bg-white/10">
          <CircleAlert aria-hidden="true" className="size-7" />
        </span>
        <span className="mt-4 font-heading text-xl font-semibold sm:text-2xl">
          {status === 'invalid'
            ? 'Choose a different space photo'
            : 'We could not validate this photo'}
        </span>
        <span className="mt-2 text-sm leading-6 text-white/80">{error}</span>
        <span className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-white px-5 text-sm font-medium text-red-950 transition-transform group-hover:scale-[1.02]">
          <ImagePlus />
          Choose another photo
        </span>
      </span>
    </button>
  );
}

export function RoomPhotoStep({
  photo,
  validationError,
  validationStatus,
  onChange,
}: RoomPhotoStepProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState<string>();
  const isMobile = useIsMobile();

  const addPhoto = useCallback(
    async (files: File[] | FileList) => {
      const file = [...files].find((candidate) =>
        isAcceptedImageType(candidate.type),
      );

      if (!file || !isAcceptedImageType(file.type)) {
        setFileError('Choose a JPG, PNG, or WebP image.');
        return;
      }

      if (file.size > maximumOriginalImageBytes) {
        setFileError('Choose an image smaller than 12 MB.');
        return;
      }

      try {
        const url = await readFileAsDataUrl(file);
        onChange({
          id: nanoid(),
          filename: file.name || 'Pasted space photo',
          mediaType: file.type,
          size: file.size,
          type: 'file',
          url,
        });
        setFileError(undefined);
      } catch {
        setFileError('We could not read that image. Please try another one.');
      }
    },
    [onChange],
  );

  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      if (validationStatus === 'validating') return;

      const pastedFiles = [...(event.clipboardData?.items ?? [])]
        .filter((item) => item.kind === 'file')
        .map((item) => item.getAsFile())
        .filter((file): file is File => file !== null);

      if (pastedFiles.some((file) => file.type.startsWith('image/'))) {
        event.preventDefault();
        void addPhoto(pastedFiles);
      }
    };

    document.addEventListener('paste', handlePaste);
    return () => document.removeEventListener('paste', handlePaste);
  }, [addPhoto, validationStatus]);

  const displayedError = fileError ?? (photo ? undefined : validationError);
  const hasValidationError =
    (validationStatus === 'invalid' || validationStatus === 'error') &&
    validationError !== undefined;

  return (
    <div>
      <div className="mb-7 max-w-2xl">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary-text">
          Start with your space
        </p>
        <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Show us the space you want to redesign
        </h2>
      </div>

      <input
        ref={inputRef}
        accept={acceptedImageTypes.join(',')}
        aria-label="Choose a space photo"
        className="sr-only"
        onChange={(event) => {
          if (event.currentTarget.files) {
            void addPhoto(event.currentTarget.files);
          }
          event.currentTarget.value = '';
        }}
        type="file"
      />

      {photo ? (
        <div
          aria-busy={validationStatus === 'validating'}
          className={cn(
            'relative overflow-hidden rounded-3xl border border-border bg-muted shadow-sm',
            photoAreaClassName,
          )}
        >
          <img
            src={photo.url}
            alt="Space selected for redesign"
            className="size-full object-contain"
          />
          {validationStatus === 'validating' ? (
            <div
              aria-live="polite"
              className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-black/45 text-white backdrop-blur-[2px]"
              role="status"
            >
              <LoaderCircle
                aria-hidden="true"
                className="size-8 animate-spin"
              />
              <p className="text-sm font-semibold">Validating Image</p>
            </div>
          ) : hasValidationError ? (
            <PhotoValidationErrorOverlay
              error={validationError}
              status={validationStatus}
              onChooseAnotherPhoto={() => inputRef.current?.click()}
            />
          ) : (
            <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between gap-4 bg-linear-to-t from-black/75 to-transparent px-4 pb-4 pt-14 text-white sm:px-6 sm:pb-6">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{photo.filename}</p>
                <p className="mt-0.5 text-xs text-white/70">
                  {validationStatus === 'valid'
                    ? 'Ready to redesign'
                    : 'Press Continue to validate this photo'}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button
                  className="rounded-full border-white/25 bg-black/25 text-white backdrop-blur hover:bg-black/45 hover:text-white"
                  onClick={() => inputRef.current?.click()}
                  type="button"
                  variant="outline"
                >
                  <ImagePlus />
                  Replace
                </Button>
                <Button
                  aria-label="Remove space photo"
                  className="rounded-full bg-black/25 text-white backdrop-blur hover:bg-black/45 hover:text-white"
                  onClick={() => onChange(null)}
                  type="button"
                  variant="ghost"
                >
                  <X />
                </Button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <button
          className={cn(
            'group flex w-full flex-col items-center justify-center rounded-3xl border border-dashed px-6 py-12 text-center transition-all focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30',
            photoAreaClassName,
            isDragging
              ? 'scale-[1.01] border-primary bg-primary/10'
              : 'border-border bg-card hover:border-primary/45 hover:bg-primary/[0.035]',
          )}
          onClick={() => inputRef.current?.click()}
          onDragEnter={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node)) {
              setIsDragging(false);
            }
          }}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            void addPhoto(event.dataTransfer.files);
          }}
          type="button"
        >
          <span className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary-text transition-transform group-hover:-translate-y-1">
            <Upload className="size-7" />
          </span>
          <span className="mt-5 font-heading text-xl font-semibold text-foreground">
            {isMobile || isDragging
              ? 'Upload your space photo here'
              : 'Drag your photo here'}
          </span>
          <span className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            or click to browse · paste from your clipboard with ⌘V or Ctrl+V
          </span>
          <span className="mt-5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground">
            JPG, PNG, or WebP · up to 12 MB
          </span>
        </button>
      )}

      {displayedError ? (
        <p className="mt-3 text-sm text-destructive" role="alert">
          {displayedError}
        </p>
      ) : null}
    </div>
  );
}
