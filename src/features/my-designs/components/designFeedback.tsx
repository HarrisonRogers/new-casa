import { useState } from 'react';
import { useForm } from '@tanstack/react-form-start';
import { usePostHog } from 'posthog-js/react';
import { ThumbsDown, ThumbsUp } from 'lucide-react';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/animate-ui/components/radix/alert-dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import {
  designFeedbackDefaultValues,
  designFeedbackSchema,
} from '../designFeedbackSchema';

type FeedbackResponse = 'positive' | 'negative';

const maximumFeedbackLength = 500;

export function DesignFeedback() {
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [feedbackResponse, setFeedbackResponse] =
    useState<FeedbackResponse>('positive');
  const [response, setResponse] = useState<FeedbackResponse>();
  const posthog = usePostHog();
  const form = useForm({
    defaultValues: designFeedbackDefaultValues,
    validators: {
      onChange: designFeedbackSchema,
      onSubmit: designFeedbackSchema,
    },
    onSubmit: ({ value, formApi }) => {
      designFeedbackSchema.parse(value);
      posthog.capture('design_feedback_submitted', {
        response: feedbackResponse,
      });
      setResponse(feedbackResponse);
      setIsFeedbackOpen(false);
      formApi.reset();
    },
  });

  function handleOpenChange(isOpen: boolean) {
    setIsFeedbackOpen(isOpen);

    if (!isOpen) {
      form.reset();
    }
  }

  function openFeedback(selectedResponse: FeedbackResponse) {
    setFeedbackResponse(selectedResponse);
    setIsFeedbackOpen(true);
  }

  const isNegativeFeedback = feedbackResponse === 'negative';

  return (
    <>
      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-base font-semibold text-card-foreground">
              Did you like this design?
            </h2>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Give feedback to help us improve future results.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Button
              aria-label="I like this design"
              aria-pressed={response === 'positive'}
              className={cn(
                'rounded-full',
                response === 'positive' &&
                  'border-primary/40 bg-primary/10 text-primary-text hover:bg-primary/15',
              )}
              onClick={() => openFeedback('positive')}
              size="icon"
              title="I like this design"
              type="button"
              variant="outline"
            >
              <ThumbsUp
                className={cn(response === 'positive' && 'fill-current')}
              />
            </Button>
            <Button
              aria-label="I don't like this design"
              aria-pressed={response === 'negative'}
              className={cn(
                'rounded-full',
                response === 'negative' &&
                  'border-primary/40 bg-primary/10 text-primary-text hover:bg-primary/15',
              )}
              onClick={() => openFeedback('negative')}
              size="icon"
              title="I don't like this design"
              type="button"
              variant="outline"
            >
              <ThumbsDown
                className={cn(response === 'negative' && 'fill-current')}
              />
            </Button>
          </div>
        </div>

        <p
          aria-live="polite"
          className={cn(
            'grid text-xs text-primary-text transition-[grid-template-rows,opacity,margin] duration-200',
            response
              ? 'mt-3 grid-rows-[1fr] opacity-100'
              : 'mt-0 grid-rows-[0fr] opacity-0',
          )}
        >
          <span className="overflow-hidden">
            {response ? 'Thanks for your feedback.' : null}
          </span>
        </p>
      </section>

      <AlertDialog open={isFeedbackOpen} onOpenChange={handleOpenChange}>
        <AlertDialogContent>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void form.handleSubmit();
            }}
          >
            <AlertDialogHeader>
              <AlertDialogTitle>
                {isNegativeFeedback
                  ? "Why didn't you like it?"
                  : 'What did you like?'}
              </AlertDialogTitle>
              <AlertDialogDescription className="leading-6">
                {isNegativeFeedback
                  ? "Tell us what didn't work for you about this design. Written feedback is optional."
                  : 'Tell us what worked well about this design. Written feedback is optional.'}
              </AlertDialogDescription>
            </AlertDialogHeader>

            <form.Field name="feedback">
              {(field) => {
                const error = field.state.meta.errors[0];
                const errorMessage =
                  typeof error === 'string' ? error : error?.message;

                return (
                  <div className="mt-5">
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <label
                        className="text-sm font-medium text-foreground"
                        htmlFor="design-feedback"
                      >
                        Your feedback
                      </label>
                      <span className="text-xs text-muted-foreground">
                        {field.state.value.length}/{maximumFeedbackLength}
                      </span>
                    </div>
                    <div
                      className={cn(
                        'rounded-lg border border-input bg-background shadow-xs transition-colors focus-within:border-ring focus-within:ring-1 focus-within:ring-ring/50',
                        errorMessage &&
                          'border-destructive focus-within:border-destructive focus-within:ring-destructive/20',
                      )}
                    >
                      <Textarea
                        aria-describedby={
                          errorMessage ? 'design-feedback-error' : undefined
                        }
                        aria-invalid={Boolean(errorMessage)}
                        autoFocus
                        id="design-feedback"
                        maxLength={maximumFeedbackLength}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(event.currentTarget.value)
                        }
                        placeholder={
                          isNegativeFeedback
                            ? "For example, the colours don't suit my space…"
                            : 'For example, the colours and layout feel right for my space…'
                        }
                        rows={5}
                        value={field.state.value}
                      />
                    </div>
                    {errorMessage ? (
                      <p
                        className="mt-2 text-xs text-destructive"
                        id="design-feedback-error"
                        role="alert"
                      >
                        {errorMessage}
                      </p>
                    ) : null}
                  </div>
                );
              }}
            </form.Field>

            <AlertDialogFooter className="mt-6">
              <AlertDialogCancel type="button">Not now</AlertDialogCancel>
              <AlertDialogAction
                onClick={(event) => {
                  event.preventDefault();
                  void form.handleSubmit();
                }}
                type="button"
              >
                {isNegativeFeedback ? <ThumbsDown /> : <ThumbsUp />}
                Submit feedback
              </AlertDialogAction>
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
