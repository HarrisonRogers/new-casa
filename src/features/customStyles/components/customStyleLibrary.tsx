import { useEffect, useState } from 'react';
import { convexQuery } from '@convex-dev/react-query';
import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { useMutation } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import type { Doc, Id } from '../../../../convex/_generated/dataModel';
import { Button } from '@/components/ui/button';
import { currentUserQuery } from '@/features/auth/currentUserQuery';
import { customStylesQuery } from '../customStylesQuery';
import { readSessionImage, removeSessionImage } from '../sessionImage';
import { styleErrorMessage } from '../useInspirationAnalysis';
import { CustomStyleCard } from './customStyleCard';
import { CustomStyleSkeleton } from './customStyleSkeleton';
import { StyleCreator } from './styleCreator';

export function CustomStyleLibrary({
  compact,
  selectedId,
  onUse,
}: {
  compact?: boolean;
  selectedId?: string;
  onUse: (style: Doc<'customStyles'>) => void;
}) {
  const { data: user } = useSuspenseQuery(currentUserQuery);
  const { data: results = [], isPending } = useQuery({
    ...customStylesQuery,
    enabled: Boolean(user),
    throwOnError: true,
  });
  const remove = useMutation(api.customStyles.mutations.deleteStyle.remove);
  const [creating, setCreating] = useState(false);
  const [createdStyleId, setCreatedStyleId] = useState<Id<'customStyles'>>();
  const [deleting, setDeleting] = useState<Id<'customStyles'>>();
  const [message, setMessage] = useState<string>();
  const { data: createdStyle } = useQuery(
    convexQuery(
      api.customStyles.queries.getStyle.get,
      createdStyleId ? { styleId: createdStyleId } : 'skip',
    ),
  );
  useEffect(() => {
    if (!createdStyle) return;
    setCreatedStyleId(undefined);
    if (compact) onUse(createdStyle);
  }, [createdStyle, compact, onUse]);

  if (!user) return null;
  const userId = user._id;

  async function deleteStyle(style: Doc<'customStyles'>) {
    const styleId = style._id;
    if (deleting) return;
    setDeleting(styleId);
    setMessage(undefined);
    try {
      await remove({ styleId });
      // Browser previews are optional; cleanup must not prevent deletion or
      // report a successful database deletion as a failed one.
      try {
        removeSessionImage(userId, styleId);
        if (readSessionImage(userId, 'draft')?.saveKey === style.saveKey) {
          removeSessionImage(userId, 'draft');
        }
      } catch {
        setMessage(
          'Style deleted. Its local inspiration preview could not be cleared from this tab.',
        );
      }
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
            Your latest 50 AI-created styles, ready for your next design.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setCreating(true);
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
      {!isPending && results.length === 0 ? (
        <p className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
          Turn an interior photo or moodboard into your first custom style.
        </p>
      ) : (
        <div
          aria-busy={isPending}
          className={
            compact
              ? 'grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-5'
              : 'grid gap-5 md:grid-cols-2 xl:grid-cols-3'
          }
        >
          {isPending ? (
            <>
              <span role="status" className="sr-only">
                Loading your styles…
              </span>
              {Array.from({ length: compact ? 5 : 3 }, (_, index) => (
                <CustomStyleSkeleton key={index} compact={compact} />
              ))}
            </>
          ) : (
            results.map((style) => (
              <CustomStyleCard
                key={style._id}
                style={style}
                compact={compact}
                selected={selectedId === style._id}
                deleting={deleting === style._id}
                onUse={() => onUse(style)}
                onDelete={() => void deleteStyle(style)}
              />
            ))
          )}
        </div>
      )}
      {creating && (
        <StyleCreator
          userId={userId}
          onClose={() => setCreating(false)}
          onSaved={(styleId, warning) => {
            setCreating(false);
            setCreatedStyleId(styleId);
            setMessage(
              warning ??
                (compact
                  ? 'Your style is ready and selected for this design.'
                  : 'Your style is ready to use in New Design.'),
            );
          }}
        />
      )}
    </section>
  );
}
