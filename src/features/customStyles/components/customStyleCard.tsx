import { useEffect, useState } from 'react';
import type { Doc } from '../../../../convex/_generated/dataModel';
import { Button } from '@/components/ui/button';
import { StyleOptionCard } from '@/features/designFlow/components/styleOptionCard';
import { readSessionImage } from '../sessionImage';
import { presentCustomStyle } from '../stylePresentation';
import { StylePreview } from './stylePreview';

export function CustomStyleCard({
  style,
  selected,
  compact,
  deleting,
  onUse,
  onEdit,
  onDelete,
}: {
  style: Doc<'customStyles'>;
  selected: boolean;
  compact?: boolean;
  deleting: boolean;
  onUse: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [image, setImage] = useState<string>();
  const [confirmDelete, setConfirmDelete] = useState(false);
  useEffect(() => {
    try {
      setImage(readSessionImage(style.userId, style._id)?.image);
    } catch {
      setImage(undefined);
    }
  }, [style.userId, style._id, style.revision]);
  return (
    <article className="flex min-w-0 flex-col gap-3 rounded-2xl border bg-card p-3">
      <StyleOptionCard
        style={presentCustomStyle(style)}
        isSelected={selected}
        onSelect={onUse}
      />
      {!compact && (
        <>
          <StylePreview style={style} image={image} />
          <details className="text-sm">
            <summary className="cursor-pointer font-medium">
              Design prompt · revision {style.revision}
            </summary>
            <p className="mt-2 whitespace-pre-wrap text-muted-foreground">
              {style.prompt}
            </p>
          </details>
        </>
      )}
      <div className="mt-auto flex flex-wrap gap-2">
        <Button type="button" size="sm" onClick={onUse}>
          Use this style
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={onEdit}>
          Preview / edit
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
