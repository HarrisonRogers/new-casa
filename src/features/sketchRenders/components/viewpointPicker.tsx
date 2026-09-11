import { Box, Camera } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SketchViewpoint } from '../sketchRenderSchema';

const viewpoints = [
  {
    value: 'birdsEye',
    label: '3D bird’s-eye view',
    description: 'See the whole layout from above, with the roof lifted away.',
    icon: Box,
  },
  {
    value: 'interior',
    label: 'Inside the room',
    description:
      'An eye-level view, like a photo taken from inside your space.',
    icon: Camera,
  },
] as const;

export function ViewpointPicker({
  value,
  onChange,
}: {
  value: SketchViewpoint;
  onChange: (value: SketchViewpoint) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-semibold">
        2. Choose your viewpoint
      </legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {viewpoints.map((option) => (
          <label
            key={option.value}
            className={cn(
              'relative flex cursor-pointer gap-3 rounded-2xl border p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
              value === option.value
                ? 'border-primary bg-primary/5'
                : 'border-border hover:bg-muted/40',
            )}
          >
            <input
              className="sr-only"
              type="radio"
              name="viewpoint"
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <option.icon className="mt-0.5 size-5 shrink-0 text-primary" />
            <span>
              <span className="block text-sm font-semibold">
                {option.label}
              </span>
              <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                {option.description}
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
