import { useCallback, useEffect, useRef, useState } from 'react';
import { ImagePlus, Upload, X } from 'lucide-react';
import { nanoid } from 'nanoid';

import { Button } from '@/components/ui/button';
import type { RoomPhoto } from '@/features/designFlow/designFlowSchema';
import { cn } from '@/lib/utils';
import { maximumOriginalImageBytes } from '../../../../shared/designJobRequest';

const acceptedImageTypes = ['image/jpeg', 'image/png', 'image/webp'] as const;

interface RoomPhotoStepProps {
  photo: RoomPhoto | null;
  onChange: (photo: RoomPhoto | null) => void;
}

export function RoomPhotoStep({ photo, onChange }: RoomPhotoStepProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string>();

  const addPhoto = useCallback(
    async (files: File[] | FileList) => {
      const file = [...files].find((candidate) =>
        isAcceptedImageType(candidate.type),
      );

      if (!file || !isAcceptedImageType(file.type)) {
        setError('Choose a JPG, PNG, or WebP image.');
        return;
      }

      if (file.size > maximumOriginalImageBytes) {
        setError('Choose an image smaller than 12 MB.');
        return;
      }

      try {
        const url = await readFileAsDataUrl(file);
        onChange({
          id: nanoid(),
          filename: file.name || 'Pasted room photo',
          mediaType: file.type,
          size: file.size,
          type: 'file',
          url,
        });
        setError(undefined);
      } catch {
        setError('We could not read that image. Please try another one.');
      }
    },
    [onChange],
  );

  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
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
  }, [addPhoto]);

  return (
    <div>
      <div className="mb-7 max-w-2xl">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Start with your space
        </p>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Show us the room you want to redesign
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
          Use a clear, well-lit photo that shows as much of the room as
          possible. Drag it here, choose a file, or paste an image from your
          clipboard.
        </p>
      </div>

      <input
        ref={inputRef}
        accept={acceptedImageTypes.join(',')}
        aria-label="Choose a room photo"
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
        <div className="relative overflow-hidden rounded-3xl border border-border bg-muted shadow-sm">
          <img
            src={photo.url}
            alt="Room selected for redesign"
            className="max-h-[52vh] min-h-72 w-full object-contain lg:max-h-[58vh] lg:min-h-[26rem]"
          />
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 bg-linear-to-t from-black/75 to-transparent px-4 pb-4 pt-14 text-white sm:px-6 sm:pb-6">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{photo.filename}</p>
              <p className="mt-0.5 text-xs text-white/70">Ready to redesign</p>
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
                aria-label="Remove room photo"
                className="rounded-full bg-black/25 text-white backdrop-blur hover:bg-black/45 hover:text-white"
                onClick={() => onChange(null)}
                type="button"
                variant="ghost"
              >
                <X />
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <button
          className={cn(
            'group flex min-h-80 w-full flex-col items-center justify-center rounded-3xl border border-dashed px-6 py-12 text-center transition-all focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 lg:min-h-[clamp(26rem,54vh,44rem)]',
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
          <span className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-transform group-hover:-translate-y-1">
            <Upload className="size-7" />
          </span>
          <span className="mt-5 font-heading text-xl font-semibold text-foreground">
            {isDragging ? 'Drop your room photo here' : 'Drag your photo here'}
          </span>
          <span className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            or click to browse · paste from your clipboard with ⌘V or Ctrl+V
          </span>
          <span className="mt-5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground">
            JPG, PNG, or WebP · up to 12 MB
          </span>
        </button>
      )}

      {error ? (
        <p className="mt-3 text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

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
