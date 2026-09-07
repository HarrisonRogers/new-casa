import { useState } from 'react';
import type { CustomStyleContent } from '../../../../shared/customStyle';

export function StylePreview({
  style,
  image,
}: {
  style: CustomStyleContent;
  image?: string;
}) {
  const [failedImage, setFailedImage] = useState<string>();
  return (
    <div className="space-y-4 rounded-2xl border bg-muted/20 p-4">
      {image && image !== failedImage ? (
        <img
          src={image}
          alt="Your session-local style inspiration"
          onError={() => setFailedImage(image)}
          className="max-h-72 w-full rounded-xl object-contain"
        />
      ) : (
        <p className="text-sm text-muted-foreground">
          Your saved palette and notes are always available. Inspiration images
          are kept only for this browser session.
        </p>
      )}
      <div className="grid grid-cols-3 gap-2">
        {style.palette.map((colour, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-lg border bg-card"
          >
            <div className="h-12" style={{ backgroundColor: colour.hex }} />
            <div className="p-2 text-xs">
              <p className="font-medium">{colour.label || 'Colour'}</p>
              <p>
                {colour.hex} · {colour.role}
              </p>
            </div>
          </div>
        ))}
      </div>
      <p className="text-sm">{style.description}</p>
      <p className="text-sm">
        <strong>Materials & textures: </strong>
        {style.materials.join(', ')}
      </p>
      <p className="text-sm">
        <strong>Mood & lighting: </strong>
        {style.mood}
      </p>
    </div>
  );
}
