import { useState } from 'react';
import type { Doc } from '../../../../convex/_generated/dataModel';
import { Button } from '@/components/ui/button';
import { StyleOptionCard } from '@/features/designFlow/components/styleOptionCard';
import { presentCustomStyle } from '../stylePresentation';
import { StyleDetailsDialog } from './styleDetailsDialog';
import { StyleDeleteDialog } from './styleDeleteDialog';

export function CustomStyleCard({
  style,
  selected,
  compact,
  deleting,
  onUse,
  onDelete,
}: {
  style: Doc<'customStyles'>;
  selected: boolean;
  compact?: boolean;
  deleting: boolean;
  onUse: () => void;
  onDelete: () => Promise<void>;
}) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  if (compact) {
    return (
      <StyleOptionCard
        style={presentCustomStyle(style)}
        isSelected={selected}
        onSelect={onUse}
      />
    );
  }
  return (
    <article className="flex min-w-0 flex-col gap-3 rounded-2xl border bg-card p-3">
      <StyleOptionCard
        style={presentCustomStyle(style)}
        isSelected={selected}
        opensDetails
        onSelect={() => setDetailsOpen(true)}
      />
      <div className="mt-auto flex flex-wrap gap-2">
        <Button type="button" size="sm" onClick={onUse}>
          Use this style
        </Button>
        <StyleDeleteDialog
          styleName={style.name}
          deleting={deleting}
          onDelete={onDelete}
        />
      </div>
      <StyleDetailsDialog
        style={style}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        onUse={onUse}
      />
    </article>
  );
}
