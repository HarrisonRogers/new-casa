import { Check, Sparkles } from 'lucide-react';

import { Textarea } from '@/components/ui/textarea';
import {
  styleOptions,
  type StyleOption,
} from '@/features/design-chat/styleOptions';
import { cn } from '@/lib/utils';

interface StyleBriefStepProps {
  brief: string;
  styleName?: string;
  onBriefChange: (brief: string) => void;
  onStyleChange: (style: StyleOption) => void;
}

export function StyleBriefStep({
  brief,
  styleName,
  onBriefChange,
  onStyleChange,
}: StyleBriefStepProps) {
  return (
    <div>
      <div className="mb-7 max-w-2xl">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Choose a direction
        </p>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          How should your new room feel?
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
          Describe the look, mood, and practical changes you want. Start from a
          recommended style or write your own direction.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {styleOptions.map((style) => {
          const isSelected = styleName === style.name;

          return (
            <button
              key={style.id}
              aria-pressed={isSelected}
              className={cn(
                'relative min-h-24 rounded-xl border p-3 text-left transition-all focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30',
                isSelected
                  ? 'border-primary bg-primary/8 shadow-sm'
                  : 'border-border bg-card hover:border-primary/35 hover:bg-muted/30',
              )}
              onClick={() => onStyleChange(style)}
              type="button"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={cn(
                    'flex size-7 shrink-0 items-center justify-center rounded-lg [&_svg]:size-3.5',
                    isSelected
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground',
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
            </button>
          );
        })}
      </div>

      <div className="mt-5 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <label className="text-sm font-semibold" htmlFor="design-brief">
            Your design brief
          </label>
          <span className="text-[11px] text-muted-foreground">
            {brief.length.toLocaleString()} / 4,000
          </span>
        </div>
        <Textarea
          id="design-brief"
          className="min-h-36 rounded-xl border border-input bg-background p-4 text-sm leading-6 shadow-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/15"
          maxLength={4000}
          onChange={(event) => onBriefChange(event.currentTarget.value)}
          placeholder="For example: Make the room feel brighter and calmer, add more closed storage, and keep the desk area practical for studying…"
          value={brief}
        />
      </div>
    </div>
  );
}
