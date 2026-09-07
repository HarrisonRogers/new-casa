import { useState } from 'react';
import type { Doc } from '../../../../convex/_generated/dataModel';
import { Button } from '@/components/ui/button';
import { StyleOptionCard } from '@/features/designFlow/components/styleOptionCard';
import { presentCustomStyle } from '../stylePresentation';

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
  onDelete: () => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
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
        onSelect={onUse}
      />
      <div className="mt-auto flex flex-wrap gap-2">
        <Button type="button" size="sm" onClick={onUse}>
          Use this style
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          disabled={deleting}
          onClick={() => setConfirmDelete(true)}
        >
          Delete
        </Button>
      </div>
      {confirmDelete && (
        <div className="space-y-2 rounded-lg bg-muted p-3 text-sm">
          <p>Delete “{style.name}”? Existing designs keep their saved style.</p>
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              disabled={deleting}
              onClick={onDelete}
            >
              {deleting ? 'Deleting…' : 'Delete style'}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={deleting}
              onClick={() => setConfirmDelete(false)}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </article>
  );
}
