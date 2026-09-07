import { useState } from 'react';
import { useMutation, usePaginatedQuery, useQuery } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import type { Doc, Id } from '../../../../convex/_generated/dataModel';
import { Button } from '@/components/ui/button';
import { readSessionImage, removeSessionImage } from '../sessionImage';
import { styleErrorMessage } from '../useInspirationAnalysis';
import { CustomStyleCard } from './customStyleCard';
import { StyleEditor } from './styleEditor';

function OwnedStyleLibrary({
  userId,
  compact,
  selectedId,
  onUse,
}: {
  userId: Id<'users'>;
  compact?: boolean;
  selectedId?: string;
  onUse: (style: Doc<'customStyles'>) => void;
}) {
  const { results, status, loadMore } = usePaginatedQuery(
    api.customStyles.queries.listStyles.list,
    {},
    { initialNumItems: 12 },
  );
  const remove = useMutation(api.customStyles.mutations.deleteStyle.remove);
  const [editor, setEditor] = useState<'draft' | Id<'customStyles'> | null>(
    null,
  );
  const [deleting, setDeleting] = useState<Id<'customStyles'>>();
  const [message, setMessage] = useState<string>();
  const editedStyle = useQuery(
    api.customStyles.queries.getStyle.get,
    editor && editor !== 'draft' ? { styleId: editor } : 'skip',
  );

  async function deleteStyle(style: Doc<'customStyles'>) {
    const styleId = style._id;
    if (deleting) return;
    setDeleting(styleId);
    setMessage(undefined);
    try {
      removeSessionImage(userId, styleId);
      if (readSessionImage(userId, 'draft')?.saveKey === style.saveKey) {
        removeSessionImage(userId, 'draft');
      }
      await remove({ styleId });
    } catch (error) {
      setMessage(
        styleErrorMessage(error, 'Could not delete this style. Try again.'),
      );
    } finally {
      setDeleting(undefined);
    }
  }

  return (
    <section className="space-y-4" aria-label="My styles">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-semibold">My styles</h2>
          <p className="text-sm text-muted-foreground">
            Your private palettes and reusable design directions.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setEditor('draft');
            setMessage(undefined);
          }}
        >
          Create from image
        </Button>
      </div>
      {message && (
        <p role="status" className="rounded-lg border p-3 text-sm">
          {message}
        </p>
      )}
      {status === 'LoadingFirstPage' ? (
        <p role="status">Loading styles…</p>
      ) : results.length === 0 ? (
        <p className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
          Turn an interior photo or moodboard into your first custom style.
        </p>
      ) : (
        <div
          className={
            compact
              ? 'grid gap-3 sm:grid-cols-2 xl:grid-cols-3'
              : 'grid gap-5 md:grid-cols-2 xl:grid-cols-3'
          }
        >
          {results.map((style) => (
            <CustomStyleCard
              key={style._id}
              style={style}
              compact={compact}
              selected={selectedId === style._id}
              deleting={deleting === style._id}
              onUse={() => onUse(style)}
              onEdit={() => setEditor(style._id)}
              onDelete={() => void deleteStyle(style)}
            />
          ))}
        </div>
      )}
      {(status === 'CanLoadMore' || status === 'LoadingMore') && (
        <Button
          type="button"
          variant="outline"
          disabled={status === 'LoadingMore'}
          onClick={() => loadMore(12)}
        >
          Load more styles
        </Button>
      )}
      {editor && editor !== 'draft' && editedStyle === undefined && (
        <p role="status">Opening style…</p>
      )}
      {editor && editor !== 'draft' && editedStyle === null && (
        <p role="alert">
          This style is no longer available.{' '}
          <button
            type="button"
            className="underline"
            onClick={() => setEditor(null)}
          >
            Dismiss
          </button>
        </p>
      )}
      {editor && (editor === 'draft' || editedStyle) && (
        <StyleEditor
          key={editor}
          userId={userId}
          style={editor === 'draft' ? undefined : (editedStyle ?? undefined)}
          onClose={() => setEditor(null)}
          onSaved={(_, warning) => {
            setEditor(null);
            setMessage(
              warning ?? 'Style saved. Select it below to use it in a design.',
            );
          }}
        />
      )}
    </section>
  );
}

export function CustomStyleLibrary(props: {
  compact?: boolean;
  selectedId?: string;
  onUse: (style: Doc<'customStyles'>) => void;
}) {
  const user = useQuery(api.users.queries.getCurrentUser.get);
  return user ? (
    <OwnedStyleLibrary key={user._id} userId={user._id} {...props} />
  ) : (
    <p role="status" className="text-sm text-muted-foreground">
      Loading your styles…
    </p>
  );
}
