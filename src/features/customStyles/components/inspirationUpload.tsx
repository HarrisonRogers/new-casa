import { Button } from '@/components/ui/button';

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
      <p className="text-xs text-muted-foreground">
        One interior, moodboard or material collage. JPEG, PNG or WebP, up to 12
        MB. Kept in this tab’s session only; separate from your room photo.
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
            ? 'Retry analysis'
            : 'Analyse image'}
      </Button>
      {analysing && (
        <p
          role="status"
          aria-live="polite"
          className="text-sm text-muted-foreground"
        >
          Analysing your image… Please stay here. Navigation will return when
          the request finishes or times out.
        </p>
      )}
    </section>
  );
}
