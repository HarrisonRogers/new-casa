import type { CustomStyleContent } from '../../../../shared/customStyle';

export function StylePreview({
  style,
}: {
  style: CustomStyleContent;
}) {
  return (
    <div className="space-y-4 break-words rounded-2xl border bg-muted/20 p-4">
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
      <p className="whitespace-pre-wrap text-sm leading-6">{style.description}</p>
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
