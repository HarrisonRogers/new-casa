import type { CustomStyleContent } from '../../../../shared/customStyle';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Palette = CustomStyleContent['palette'];
export function StylePaletteEditor({
  palette,
  onChange,
}: {
  palette: Palette;
  onChange: (value: Palette) => void;
}) {
  function update(index: number, value: Partial<Palette[number]>) {
    onChange(
      palette.map((colour, i) =>
        i === index ? { ...colour, ...value } : colour,
      ),
    );
  }
  return (
    <fieldset className="space-y-3">
      <legend className="mb-2 text-sm font-medium">
        Palette · 3–6 colours
      </legend>
      {palette.map((colour, index) => (
        <div
          key={index}
          className="flex flex-wrap items-center gap-2 rounded-xl border p-2"
        >
          <input
            aria-label={`Colour ${index + 1}`}
            type="color"
            value={
              /^#[0-9a-fA-F]{6}$/.test(colour.hex) ? colour.hex : '#ffffff'
            }
            onChange={(event) => update(index, { hex: event.target.value })}
            className="h-9 w-10"
          />
          <Input
            aria-label={`Colour ${index + 1} label`}
            value={colour.label}
            maxLength={60}
            onChange={(event) => update(index, { label: event.target.value })}
            placeholder="Colour name"
            className="min-w-24 flex-1"
          />
          <Input
            aria-label={`Colour ${index + 1} HEX`}
            value={colour.hex}
            maxLength={7}
            onChange={(event) => update(index, { hex: event.target.value })}
            className="w-24"
          />
          <select
            aria-label={`Colour ${index + 1} role`}
            value={colour.role}
            onChange={(event) =>
              update(index, {
                role: event.target.value as Palette[number]['role'],
              })
            }
            className="h-9 rounded-md border bg-background px-2 text-sm"
          >
            <option value="base">Base</option>
            <option value="secondary">Secondary</option>
            <option value="accent">Accent</option>
          </select>
          <Button
            type="button"
            variant="ghost"
            disabled={palette.length <= 3}
            onClick={() => onChange(palette.filter((_, i) => i !== index))}
            aria-label={`Remove colour ${index + 1}`}
          >
            Remove
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        disabled={palette.length >= 6}
        onClick={() =>
          onChange([...palette, { label: '', hex: '#FFFFFF', role: 'accent' }])
        }
      >
        Add colour
      </Button>
    </fieldset>
  );
}
