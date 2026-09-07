import { withTimeout } from '@/lib/withTimeout';
import { useEffect, useRef, useState } from 'react';
import { useForm } from '@tanstack/react-form-start';
import { useBlocker } from '@tanstack/react-router';
import { useMutation } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import type { Doc, Id } from '../../../../convex/_generated/dataModel';
import {
  buildStylePrompt,
  styleNotesKey,
} from '../../../../shared/customStyle';
import { Button } from '@/components/ui/button';
import {
  customStyleDefaultValues,
  customStyleSchema,
} from '../customStyleSchema';
import { moveSessionImage, removeSessionImage } from '../sessionImage';
import {
  styleErrorMessage,
  useInspirationAnalysis,
} from '../useInspirationAnalysis';
import { InspirationUpload } from './inspirationUpload';
import { StyleTextField } from './styleTextField';
import { StylePaletteEditor } from './stylePaletteEditor';
import { StylePreview } from './stylePreview';
import { StyleDialog } from './styleDialog';

export function StyleEditor({
  userId,
  style,
  onClose,
  onSaved,
}: {
  userId: Id<'users'>;
  style?: Doc<'customStyles'>;
  onClose: () => void;
  onSaved: (styleId: Id<'customStyles'>, warning?: string) => void;
}) {
  const save = useMutation(api.customStyles.mutations.saveStyle.save);
  const update = useMutation(api.customStyles.mutations.updateStyle.update);
  const [saveError, setSaveError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const saveActive = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const [reviewedNotes, setReviewedNotes] = useState(
    style ? styleNotesKey(style) : '',
  );
  const analysis = useInspirationAnalysis({ userId, styleId: style?._id });
  const initialRevision = useRef(style?.revision);
  const form = useForm({
    defaultValues: style
      ? customStyleSchema.parse(style)
      : customStyleDefaultValues,
    validators: { onSubmit: customStyleSchema },
    onSubmit: async ({ value }) => {
      if (
        saveActive.current ||
        !analysis.hasSuggestion ||
        analysis.phase !== 'idle' ||
        styleNotesKey(value) !== reviewedNotes
      )
        return;
      saveActive.current = true;
      setSaving(true);
      setSaveError(undefined);
      try {
        const content = customStyleSchema.parse(value);
        let styleId = style?._id;
        if (style) {
          await withTimeout(
            update({
              styleId: style._id,
              revision: initialRevision.current ?? style.revision,
              content,
            }),
            20_000,
            'Saving is taking too long. Try Save style again when connected.',
          );
        } else {
          if (!analysis.sessionImage)
            throw new Error(
              'Choose and analyse an inspiration image before saving.',
            );
          styleId = await withTimeout(
            save({
              content,
              saveKey: analysis.sessionImage.saveKey,
            }),
            20_000,
            'Saving is taking too long. Try Save style again when connected.',
          );
        }
        if (!styleId || !mounted.current) return;
        let warning: string | undefined;
        if (analysis.sessionImage) {
          try {
            moveSessionImage(
              userId,
              style?._id ?? 'draft',
              styleId,
              analysis.sessionImage,
            );
          } catch (caught) {
            warning = `Style saved. ${styleErrorMessage(caught, 'The session preview could not be transferred.')}`;
          }
        }
        onSaved(styleId, warning);
      } catch (caught) {
        if (!mounted.current) return;
        setSaveError(
          styleErrorMessage(caught, 'Could not save this style. Try again.'),
        );
      } finally {
        saveActive.current = false;
        if (mounted.current) setSaving(false);
      }
    },
  });
  const busy = saving || analysis.phase !== 'idle';
  useBlocker({
    shouldBlockFn: () => saving,
    enableBeforeUnload: saving,
    disabled: !saving,
  });

  function discard() {
    try {
      removeSessionImage(userId, style?._id ?? 'draft');
      onClose();
    } catch (caught) {
      setSaveError(
        styleErrorMessage(caught, 'Could not discard the session image.'),
      );
    }
  }

  return (
    <StyleDialog busy={busy} onClose={onClose}>
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-semibold">
            {style ? 'Edit style' : 'Create from image'}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            An interpretation to make your own. Colours and notes stay saved;
            the image stays in this session.
          </p>
        </div>
        <Button type="button" variant="ghost" disabled={busy} onClick={onClose}>
          Close
        </Button>
      </div>
      <InspirationUpload
        image={analysis.sessionImage?.image}
        busy={busy}
        analysing={analysis.phase === 'analysing'}
        error={analysis.error}
        onFile={(file) => void analysis.chooseImage(file)}
        onAnalyze={() =>
          void analysis.analyzeImage((suggestion) => {
            form.reset(suggestion);
            setReviewedNotes(styleNotesKey(suggestion));
            setSaveError(undefined);
          })
        }
      />
      {analysis.hasSuggestion ? (
        <form
          className="mt-6"
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            void form.handleSubmit();
          }}
        >
          <fieldset
            disabled={busy || !analysis.hasSuggestion}
            className="grid min-w-0 gap-6 disabled:opacity-60 lg:grid-cols-2"
          >
            <div className="min-w-0 space-y-4">
              <form.Field name="name">
                {(field) => (
                  <StyleTextField
                    label="Style name"
                    value={field.state.value}
                    maxLength={100}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                  />
                )}
              </form.Field>
              <form.Field name="description">
                {(field) => (
                  <StyleTextField
                    label="Description"
                    multiline
                    value={field.state.value}
                    maxLength={500}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                  />
                )}
              </form.Field>
              <form.Field name="palette">
                {(field) => (
                  <StylePaletteEditor
                    palette={field.state.value}
                    onChange={field.handleChange}
                  />
                )}
              </form.Field>
              <form.Field name="materials">
                {(field) => (
                  <StyleTextField
                    label="Materials & textures (one per line)"
                    multiline
                    value={field.state.value.join('\n')}
                    maxLength={1009}
                    onBlur={field.handleBlur}
                    onChange={(event) =>
                      field.handleChange(event.target.value.split('\n'))
                    }
                  />
                )}
              </form.Field>
              <form.Field name="mood">
                {(field) => (
                  <StyleTextField
                    label="Mood & lighting"
                    multiline
                    value={field.state.value}
                    maxLength={500}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                  />
                )}
              </form.Field>
            </div>
            <div className="min-w-0 space-y-4">
              <form.Subscribe selector={(state) => state.values}>
                {(value) => (
                  <StylePreview
                    style={value}
                    image={analysis.sessionImage?.image}
                  />
                )}
              </form.Subscribe>
              <form.Field name="prompt">
                {(field) => (
                  <StyleTextField
                    label="Reusable design prompt"
                    multiline
                    className="min-h-60"
                    value={field.state.value}
                    maxLength={4000}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                  />
                )}
              </form.Field>
              <p className="text-xs text-muted-foreground">
                Keep every palette HEX colour in the prompt. Refresh replaces
                the proposed prompt, including your wording, with the current
                palette and notes.
              </p>
              <form.Subscribe selector={(state) => state.values}>
                {(value) => (
                  <div className="space-y-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        form.setFieldValue('prompt', buildStylePrompt(value));
                        setReviewedNotes(styleNotesKey(value));
                      }}
                    >
                      Refresh proposed prompt
                    </Button>
                    {styleNotesKey(value) !== reviewedNotes && (
                      <div className="space-y-2 rounded-lg bg-muted p-3 text-sm">
                        <p>
                          Your palette or notes changed. Refresh the prompt, or
                          edit it to match and confirm below.
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setReviewedNotes(styleNotesKey(value))}
                        >
                          I aligned my prompt with these notes
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </form.Subscribe>
            </div>
          </fieldset>
          <form.Subscribe
            selector={(state) =>
              [
                state.values,
                state.isSubmitting,
                state.submissionAttempts,
              ] as const
            }
          >
            {([value, isSubmitting, attempts]) => {
              const result = customStyleSchema.safeParse(value);
              return (
                <div className="mt-5 space-y-3">
                  {attempts > 0 && !result.success && (
                    <ul
                      role="alert"
                      className="list-inside list-disc text-sm text-destructive"
                    >
                      {result.error.issues.map((issue, index) => (
                        <li key={index}>
                          {issue.path.join(' ')}: {issue.message}
                        </li>
                      ))}
                    </ul>
                  )}
                  {saveError && (
                    <p role="alert" className="text-sm text-destructive">
                      {saveError}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-3">
                    <Button
                      type="submit"
                      disabled={
                        busy ||
                        isSubmitting ||
                        !analysis.hasSuggestion ||
                        styleNotesKey(value) !== reviewedNotes
                      }
                    >
                      {saving ? 'Saving…' : 'Save style'}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={busy}
                      onClick={discard}
                    >
                      {style
                        ? 'Discard edits & session image'
                        : 'Discard draft'}
                    </Button>
                  </div>
                </div>
              );
            }}
          </form.Subscribe>
        </form>
      ) : (
        <p className="mt-5 text-sm text-muted-foreground">
          Analyse an image to see its suggested palette, notes and editable
          prompt. Nothing is saved until you choose Save style.
        </p>
      )}
    </StyleDialog>
  );
}
