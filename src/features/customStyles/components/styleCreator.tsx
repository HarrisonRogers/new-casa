import type { DesignCategory } from '../../../../shared/designCategory';
import {
  designCategoryLabels,
  getDesignCategory,
} from '../../../../shared/designCategory';
import { useEffect, useRef, useState } from 'react';
import { useBlocker } from '@tanstack/react-router';
import { useMutation } from 'convex/react';
import { usePostHog } from 'posthog-js/react';
import { api } from '../../../../convex/_generated/api';
import type { Id } from '../../../../convex/_generated/dataModel';
import { customStyleSchema } from '../../../../shared/customStyle';
import type { CustomStyleContent } from '../../../../shared/customStyle';
import { withTimeout } from '@/lib/withTimeout';
import { Button } from '@/components/ui/button';
import {
  DialogClose,
  DialogDescription,
  DialogTitle,
} from '@/components/animate-ui/components/base/dialog';
import { removeSessionImage, writeSessionImage } from '../sessionImage';
import {
  styleErrorMessage,
  useInspirationAnalysis,
} from '../useInspirationAnalysis';
import { InspirationUpload } from './inspirationUpload';
import { StyleDialog } from './styleDialog';

export function StyleCreator({
  category,
  userId,
  onClose,
  onSaved,
}: {
  category?: DesignCategory;
  userId: Id<'users'>;
  onClose: () => void;
  onSaved: (styleId: Id<'customStyles'>, warning?: string) => void;
}) {
  const save = useMutation(api.customStyles.mutations.saveStyle.save);
  const posthog = usePostHog();
  const analysis = useInspirationAnalysis({ userId, category });
  const [open, setOpen] = useState(true);
  const afterClose = useRef<(() => void) | null>(null);
  const [saveError, setSaveError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [pendingStyle, setPendingStyle] = useState<CustomStyleContent>();
  const completedStyle = pendingStyle ?? analysis.sessionImage?.completedStyle;
  const saveActive = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const busy = saving || analysis.phase !== 'idle';

  useBlocker({
    shouldBlockFn: () => saveActive.current,
    enableBeforeUnload: saving,
    disabled: !saving,
  });

  async function saveCompletedStyle(suggestion: CustomStyleContent) {
    if (saveActive.current || !analysis.sessionImage) return;
    saveActive.current = true;
    setSaving(true);
    setSaveError(undefined);
    setPendingStyle(suggestion);
    try {
      const content = customStyleSchema.parse(suggestion);
      const draft = { ...analysis.sessionImage, completedStyle: content };
      // Persist the exact result before sending a write that may outlive this
      // popup. Reopening or reloading can retry the same content and save key.
      writeSessionImage(userId, 'draft', draft);
      const styleId = await withTimeout(
        save({ content, saveKey: draft.saveKey }),
        20_000,
        'Saving is taking too long. Retry saving when connected.',
      );
      if (!mounted.current) return;
      posthog.capture('custom_style_saved', {
        category: getDesignCategory(category),
      });
      let warning: string | undefined;
      try {
        // Keep recovery data until the save is acknowledged, then release it.
        removeSessionImage(userId, 'draft');
      } catch (caught) {
        warning = `Style saved. ${styleErrorMessage(caught, 'The saved draft could not be cleared from this tab.')}`;
      }
      afterClose.current = () => onSaved(styleId, warning);
      setOpen(false);
    } catch (caught) {
      if (mounted.current) {
        setSaveError(
          styleErrorMessage(caught, 'Could not save this style. Try again.'),
        );
      }
    } finally {
      saveActive.current = false;
      if (mounted.current) setSaving(false);
    }
  }

  function closeCreator() {
    if (busy) return;
    afterClose.current = onClose;
    setOpen(false);
  }

  return (
    <StyleDialog
      open={open}
      busy={busy}
      onPaste={(event) => {
        const file = Array.from(event.clipboardData.files).find((item) =>
          item.type.startsWith('image/'),
        );
        if (!file) return;
        event.preventDefault();
        event.stopPropagation();
        if (!open || busy || completedStyle) return;
        void analysis.chooseImage(file);
      }}
      onClose={closeCreator}
      onClosed={() => {
        const complete = afterClose.current;
        afterClose.current = null;
        complete?.();
      }}
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <DialogTitle className="font-heading text-2xl font-semibold">
            Create an{' '}
            {designCategoryLabels[getDesignCategory(category)].toLowerCase()}{' '}
            style
          </DialogTitle>
          <DialogDescription className="mt-1 text-sm text-muted-foreground">
            AI will choose the colours, materials and lighting from your
            inspiration and save a finished style, ready to use in New Design.
          </DialogDescription>
        </div>
        <DialogClose
          render={<Button type="button" variant="ghost" />}
          disabled={busy}
        >
          Close
        </DialogClose>
      </div>
      {completedStyle ? (
        <div className="space-y-3" aria-busy={saving}>
          {saving && <p role="status">Saving your style…</p>}
          {saveError && (
            <p role="alert" className="text-sm text-destructive">
              {saveError}
            </p>
          )}
          {!saving && (
            <>
              {!saveError && (
                <p role="status">
                  Your style is ready. Finish saving to continue.
                </p>
              )}
              <Button
                type="button"
                disabled={busy}
                onClick={() => void saveCompletedStyle(completedStyle)}
              >
                {saveError ? 'Retry saving' : 'Finish saving'}
              </Button>
            </>
          )}
        </div>
      ) : (
        <InspirationUpload
          image={analysis.sessionImage?.image}
          busy={busy}
          analysing={analysis.phase === 'analysing'}
          error={analysis.error}
          onFile={(file) => void analysis.chooseImage(file)}
          onAnalyze={() => void analysis.analyzeImage(saveCompletedStyle)}
        />
      )}
    </StyleDialog>
  );
}
