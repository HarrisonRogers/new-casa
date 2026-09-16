import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/useMobile';

export function InspirationUpload({
  image,
  busy,
  analysing,
  error,
  onFile,
  onAnalyze,
}: {
  image?: string;
  busy: boolean;
  analysing: boolean;
  error?: string;
  onFile: (file: File) => void;
  onAnalyze: () => void;
}) {
  const isMobile = useIsMobile();
  return (
    <section className="space-y-3 rounded-xl border p-4" aria-busy={busy}>
      <label htmlFor="style-inspiration" className="block text-sm font-medium">
        Inspiration image
      </label>
      <input
        id="style-inspiration"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={busy}
        className="block w-full text-sm file:mr-3 file:rounded-lg file:border file:bg-muted file:px-3 file:py-2"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = '';
          if (file) onFile(file);
        }}
      />
      {!isMobile && (
        <p className="text-xs text-muted-foreground">
          Choose a file or paste an image anywhere in this window with ⌘V or
          Ctrl+V.
        </p>
      )}
      <p className="text-xs text-muted-foreground">
        One indoor or outdoor photo, moodboard or material collage. JPEG, PNG or
        WebP, up to 12 MB. Kept in this tab until your style is saved; separate
        from your space photo.
      </p>
      {image && (
        <img
          src={image}
          alt="Selected inspiration"
          className="max-h-40 rounded-lg object-contain"
        />
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="button" disabled={!image || busy} onClick={onAnalyze}>
        {analysing
          ? 'Analysing your image…'
          : error
            ? 'Try again'
            : 'Create style'}
      </Button>
      {analysing && (
        <p
          role="status"
          aria-live="polite"
          className="text-sm text-muted-foreground"
        >
          AI is creating your style. It will be saved automatically when ready.
        </p>
      )}
    </section>
  );
}
