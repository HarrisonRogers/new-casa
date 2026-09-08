import { Check, Sparkles } from 'lucide-react';

import type { StylePresentation } from '@/features/customStyles/stylePresentation';
import { cn } from '@/lib/utils';

interface StyleOptionCardProps {
  isSelected: boolean;
  onSelect: () => void;
  opensDetails?: boolean;
  style: StylePresentation;
}

export function StyleOptionCard({
  isSelected,
  onSelect,
  opensDetails = false,
  style,
}: StyleOptionCardProps) {
  return (
    <button
      aria-pressed={opensDetails ? undefined : isSelected}
      aria-haspopup={opensDetails ? 'dialog' : undefined}
      aria-label={opensDetails ? `View details for ${style.name}` : undefined}
      className={cn(
        'group relative overflow-hidden rounded-xl border bg-card text-left transition-all focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30',
        isSelected
          ? 'border-primary shadow-sm ring-1 ring-primary/20'
          : 'border-border hover:border-primary/35 hover:bg-muted/30',
      )}
      onClick={onSelect}
      type="button"
    >
      <div
        aria-label={`Colour palette: ${style.paletteLabel}`}
        className="grid h-9 grid-flow-col auto-cols-fr border-b border-black/5"
        role="img"
      >
        {style.palette.map((colour, index) => (
          <span key={index} style={{ backgroundColor: colour }} />
        ))}
      </div>
      <div className="p-3">
        <div className="flex items-center gap-2.5">
          <span
            className={cn(
              'flex size-7 shrink-0 items-center justify-center rounded-lg transition-colors [&_svg]:size-3.5',
              isSelected
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground group-hover:text-foreground',
            )}
          >
            {isSelected ? <Check /> : <Sparkles />}
          </span>
          <p className="text-xs font-semibold leading-4 text-foreground">
            {style.name}
          </p>
        </div>
        <p className="mt-2 line-clamp-2 text-[11px] leading-4 text-muted-foreground">
          {style.description}
        </p>
      </div>
    </button>
  );
}
