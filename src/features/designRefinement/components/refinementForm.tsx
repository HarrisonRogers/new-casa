import { LoaderCircle, Sparkles } from 'lucide-react';
import type { DesignDetail } from '../../../../convex/designs/validators/design';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { getSubmitErrorMessage } from '@/lib/formError';
import { refinementSuggestions } from '../refinementFormSchema';
import type { DesignRefinementEditor } from '../useDesignRefinement';

export function RefinementForm({
  design,
  editor,
}: {
  design: DesignDetail;
  editor: DesignRefinementEditor;
}) {
  const { form, latest, isRunning, isSelectingVersion } = editor;
  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (!isRunning && !isSelectingVersion) void form.handleSubmit();
      }}
    >
      <form.Field name="request">
        {(field) => {
          const error = field.state.meta.isTouched
            ? field.state.meta.errors[0]?.message
            : undefined;
          return (
            <div>
              <div
                className="mt-4 flex flex-wrap gap-2"
                aria-label="Suggested edits"
              >
                {refinementSuggestions.map((suggestion) => (
                  <Button
                    key={suggestion.label}
                    size="sm"
                    variant="outline"
                    className="h-auto rounded-full px-3 py-1.5 text-xs"
                    type="button"
                    disabled={isRunning || isSelectingVersion}
                    onClick={() => field.handleChange(suggestion.request)}
                  >
                    {suggestion.label}
                  </Button>
                ))}
              </div>
              <Textarea
                id="refinement-request"
                aria-label="Describe the changes to this version"
                className="mt-2 min-h-36 resize-y rounded-xl border border-input bg-background p-4 leading-6 transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/15 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/20"
                placeholder="Use warmer colours, soften the lighting, and keep the sofa as it is…"
                value={field.state.value}
                maxLength={2_000}
                disabled={isRunning || isSelectingVersion}
                aria-invalid={Boolean(error)}
                aria-describedby={
                  error ? 'refinement-request-error' : 'refinement-request-help'
                }
                onBlur={field.handleBlur}
                onChange={(event) =>
                  field.handleChange(event.currentTarget.value)
                }
              />
              <div className="mt-2 flex items-start justify-between gap-3 text-xs text-muted-foreground">
                <p id="refinement-request-help">
                  We’ll try to keep everything else the same.
                </p>
              </div>
              {error && (
                <p
                  id="refinement-request-error"
                  className="mt-2 text-xs text-destructive"
                  role="alert"
                >
                  {error}
                </p>
              )}
            </div>
          );
        }}
      </form.Field>
      {latest?.status === 'failed' &&
        latest.sourceDesignId === design._id &&
        !isRunning && (
          <div
            className="space-y-2 rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm"
            role="alert"
          >
            <p>
              {latest.errorMessage ??
                'This edit could not be completed. Your versions are safe.'}
            </p>
            <p className="line-clamp-3 text-xs text-muted-foreground">
              {latest.request}
            </p>
          </div>
        )}
      <form.Subscribe
        selector={(state) =>
          [
            state.isSubmitting,
            state.canSubmit,
            getSubmitErrorMessage(state.errorMap.onSubmit),
          ] as const
        }
      >
        {([isSubmitting, canSubmit, error]) => (
          <>
            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
            <Button
              className="w-full rounded-full"
              type="submit"
              size="lg"
              disabled={
                isSubmitting ||
                !canSubmit ||
                isRunning ||
                isSelectingVersion ||
                latest === undefined
              }
            >
              {isSubmitting || isRunning ? (
                <LoaderCircle className="animate-spin" />
              ) : (
                <Sparkles />
              )}
              {isSubmitting
                ? 'Starting edit…'
                : isRunning
                  ? 'Generating refinement…'
                  : 'Generate refinement'}
            </Button>
          </>
        )}
      </form.Subscribe>
      <p className="text-xs leading-5 text-muted-foreground">
        Every completed edit is saved as a new version. Your original design and
        all earlier iterations stay available.
      </p>
    </form>
  );
}
