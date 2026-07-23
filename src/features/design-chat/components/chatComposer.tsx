import { useRef, useState } from 'react';
import { type ChangeEvent, type FormEvent, type KeyboardEvent } from 'react';
import {
  ArrowUp,
  ImagePlus,
  Sparkles,
  X,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import {
  styleOptions,
  type StyleOption,
} from '@/features/design-chat/styleOptions';

export interface DesignRequest {
  imageUrl: string;
  fileName: string;
  prompt: string;
  styleName?: string;
}

interface ChatComposerProps {
  onSubmit: (request: DesignRequest) => void;
}

export function ChatComposer({ onSubmit }: ChatComposerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageUrl, setImageUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [prompt, setPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState<StyleOption>();

  const selectStyle = (style: StyleOption) => {
    setSelectedStyle(style);
    setPrompt(style.prompt);
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.addEventListener('load', () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
        setFileName(file.name);
      }
    });
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImageUrl('');
    setFileName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const submitRequest = () => {
    const trimmedPrompt = prompt.trim();

    if (!imageUrl || !trimmedPrompt) {
      return;
    }

    onSubmit({
      imageUrl,
      fileName,
      prompt: trimmedPrompt,
      styleName: selectedStyle?.name,
    });
    removeImage();
    setPrompt('');
    setSelectedStyle(undefined);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitRequest();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submitRequest();
    }
  };

  return (
    <div className="border-t border-border/70 bg-background/95 px-4 pb-4 pt-3 backdrop-blur md:px-8 md:pb-6">
      <div className="mx-auto max-w-3xl">
        <div className="mb-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {styleOptions.map((style) => (
            <button
              key={style.id}
              type="button"
              aria-pressed={selectedStyle?.id === style.id}
              onClick={() => selectStyle(style)}
              className={cn(
                'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                selectedStyle?.id === style.id
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border bg-background text-muted-foreground hover:border-foreground/20 hover:text-foreground',
              )}
            >
              {style.name}
            </button>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-2xl border border-border bg-card shadow-[0_16px_50px_-28px_rgba(0,0,0,0.35)] transition-shadow focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/15"
        >
          {imageUrl ? (
            <div className="flex items-center gap-3 border-b bg-muted/35 p-3">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-xl border bg-muted">
                <img
                  src={imageUrl}
                  alt="Selected dorm room"
                  className="size-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{fileName}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Ready to include in your design request
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="rounded-full"
                onClick={removeImage}
                aria-label="Remove selected image"
              >
                <X />
              </Button>
            </div>
          ) : null}

          <Textarea
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            onKeyDown={handleKeyDown}
            rows={3}
            placeholder="Describe how you'd like your dorm room to feel..."
            aria-label="Describe your dorm room style"
          />

          <div className="flex items-center justify-between gap-3 px-2.5 pb-2.5">
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={handleImageChange}
              />
              <Button
                type="button"
                variant="ghost"
                className="rounded-full text-muted-foreground"
                onClick={() => fileInputRef.current?.click()}
              >
                <ImagePlus />
                {imageUrl ? 'Change photo' : 'Add dorm photo'}
              </Button>
            </div>
            <Button
              type="submit"
              size="icon"
              disabled={!imageUrl || !prompt.trim()}
              className="rounded-full"
              aria-label="Send design request"
            >
              <ArrowUp />
            </Button>
          </div>
        </form>

        <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-[11px] text-muted-foreground">
          <Sparkles className="size-3" />
          Prototype only — your photo stays in this browser session.
        </p>
      </div>
    </div>
  );
}


