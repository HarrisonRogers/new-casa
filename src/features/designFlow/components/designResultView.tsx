import { useState } from 'react';
import { Download, Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { type RenderedDesign } from '@/features/design-chat/schemas/designSchemas';
import { cn } from '@/lib/utils';

interface DesignResultViewProps {
  originalImageUrl: string;
  result: RenderedDesign;
  onStartOver: () => void;
}

export function DesignResultView({
  originalImageUrl,
  result,
  onStartOver,
}: DesignResultViewProps) {
  const [showOriginal, setShowOriginal] = useState(false);
  const generatedImageUrl = `data:${result.mediaType};base64,${result.base64}`;
  const displayedImageUrl = showOriginal ? originalImageUrl : generatedImageUrl;
  const extension =
    result.mediaType === 'image/png'
      ? 'png'
      : result.mediaType === 'image/webp'
        ? 'webp'
        : 'jpg';

  return (
    <main className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-neutral-950 text-white">
      <div className="absolute inset-0">
        <img
          src={displayedImageUrl}
          alt={showOriginal ? 'Original uploaded room' : result.alt}
          className="size-full object-contain"
        />
        <div className="absolute inset-0 bg-linear-to-b from-black/55 via-transparent to-black/80" />
      </div>

      <header className="relative z-10 flex flex-wrap items-start justify-between gap-3 p-4 sm:p-6">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/65">
            Your completed design
          </p>
          <h1 className="mt-1 font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            {showOriginal ? 'Your original room' : 'Your redesigned room'}
          </h1>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <div className="flex rounded-full border border-white/20 bg-black/35 p-1 backdrop-blur-md">
            <button
              aria-pressed={!showOriginal}
              className={cn(
                'rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
                showOriginal
                  ? 'text-white/70 hover:text-white'
                  : 'bg-white text-black',
              )}
              onClick={() => setShowOriginal(false)}
              type="button"
            >
              Design
            </button>
            <button
              aria-pressed={showOriginal}
              className={cn(
                'rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
                showOriginal
                  ? 'bg-white text-black'
                  : 'text-white/70 hover:text-white',
              )}
              onClick={() => setShowOriginal(true)}
              type="button"
            >
              Original
            </button>
          </div>
          <Button
            className="rounded-full border-white/20 bg-black/35 text-white backdrop-blur-md hover:bg-black/55 hover:text-white"
            render={
              <a
                href={generatedImageUrl}
                download={`room-design.${extension}`}
              />
            }
            variant="outline"
          >
            <Download />
            <span className="hidden sm:inline">Download</span>
          </Button>
          <Button
            className="rounded-full bg-white text-black hover:bg-white/85"
            onClick={onStartOver}
            type="button"
          >
            <Plus />
            New design
          </Button>
        </div>
      </header>
    </main>
  );
}
