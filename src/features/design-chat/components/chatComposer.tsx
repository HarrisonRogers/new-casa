import { useEffect, useMemo } from 'react';
import { useForm } from '@tanstack/react-form-start';
import { DollarSign, ImagePlus, MapPin, X } from 'lucide-react';
import { type ChatStatus, type FileUIPart } from 'ai';

import { maxRoomImageBytes } from '../../../../shared/roomImages';

import {
  PromptInput,
  PromptInputButton,
  PromptInputFooter,
  PromptInputHeader,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
  preparePromptInputFiles,
} from '@/components/ai-elements/promptInput';
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from '@/components/ui/attachment';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import {
  styleOptions,
  type StyleOption,
} from '@/features/design-chat/styleOptions';
import {
  createChatComposerSchema,
  type ChatComposerFormValues,
} from '@/features/design-chat/schemas/chatComposerSchema';
import {
  countryOptions,
  type Country,
} from '@/features/onboarding/onboardingOptions';
import {
  createSubmitErrorMap,
  getErrorMessage,
  getSubmitErrorMessage,
} from '@/lib/formError';

const countrySelectItems = countryOptions.map((option) => ({
  label: option.name,
  value: option.name,
}));

export interface DesignComposerRequest {
  text: string;
  files: FileUIPart[];
  budget: number;
  region: Country;
  styleName?: string;
}

interface ChatComposerProps {
  status: ChatStatus;
  hasRoomImage: boolean;
  defaultBudget: number;
  defaultRegion: Country;
  onSubmit: (request: DesignComposerRequest) => Promise<void>;
  onStop: () => void;
}

export function ChatComposer({
  status,
  hasRoomImage,
  defaultBudget,
  defaultRegion,
  onSubmit,
  onStop,
}: ChatComposerProps) {
  const defaultValues: ChatComposerFormValues = {
    text: '',
    files: [],
    budget: defaultBudget,
    region: defaultRegion,
    styleName: undefined,
  };
  const chatComposerSchema = useMemo(
    () => createChatComposerSchema(hasRoomImage),
    [hasRoomImage],
  );
  const form = useForm({
    defaultValues,
    validators: {
      onSubmit: chatComposerSchema,
    },
    onSubmit: async ({ value, formApi }) => {
      const budget = value.budget ?? defaultBudget;

      try {
        const files = await preparePromptInputFiles(value.files);
        await onSubmit({
          text: value.text.trim(),
          files,
          budget,
          region: value.region,
          styleName: value.styleName,
        });
        formApi.resetField('text');
        formApi.resetField('files');
        formApi.resetField('styleName');
      } catch (caughtError) {
        formApi.setErrorMap(
          createSubmitErrorMap(
            caughtError,
            'We could not send your design request. Please try again.',
          ),
        );
        throw caughtError;
      }
    },
  });

  useEffect(() => {
    if (!form.getFieldMeta('region')?.isDirty) {
      form.setFieldValue('region', defaultRegion, {
        dontUpdateMeta: true,
        dontValidate: true,
      });
    }
  }, [defaultRegion, form]);

  useEffect(() => {
    if (!form.getFieldMeta('budget')?.isDirty) {
      form.setFieldValue('budget', defaultBudget, {
        dontUpdateMeta: true,
        dontValidate: true,
      });
    }
  }, [defaultBudget, form]);

  const selectStyle = (style: StyleOption) => {
    form.setFieldValue('styleName', style.name);
    form.setFieldValue('text', style.prompt);
  };

  const isWorking = status === 'submitted' || status === 'streaming';

  return (
    <div className="border-t border-border/70 bg-background/95 px-4 pb-4 pt-3 backdrop-blur md:px-8 md:pb-6">
      <div className="mx-auto max-w-4xl">
        <form.Subscribe selector={(state) => state.values.styleName}>
          {(styleName) => (
            <div className="mb-3 flex gap-2 overflow-x-auto pb-1 scrollbar-none [&::-webkit-scrollbar]:hidden">
              {styleOptions.map((style) => (
                <button
                  key={style.id}
                  type="button"
                  aria-pressed={styleName === style.name}
                  onClick={() => selectStyle(style)}
                  className={cn(
                    'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                    styleName === style.name
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border bg-background text-muted-foreground hover:border-foreground/20 hover:text-foreground',
                  )}
                >
                  {style.name}
                </button>
              ))}
            </div>
          )}
        </form.Subscribe>

        <form.Field name="files">
          {(filesField) => (
            <PromptInput
              accept="image/png,image/jpeg,image/webp"
              maxFiles={1}
              maxFileSize={maxRoomImageBytes}
              files={filesField.state.value}
              globalDrop
              onError={(error) =>
                form.setErrorMap({
                  onSubmit: { form: error.message, fields: {} },
                })
              }
              onFilesChange={filesField.handleChange}
              onSubmit={() => void form.handleSubmit()}
              className="[&_[data-slot=input-group]]:rounded-2xl [&_[data-slot=input-group]]:border-border **:data-[slot=input-group]:bg-card [&_[data-slot=input-group]]:shadow-[0_16px_50px_-28px_rgba(0,0,0,0.35)] [&_[data-slot=input-group]]:has-disabled:bg-card [&_[data-slot=input-group]]:has-disabled:opacity-100 [&_[data-slot=input-group]]:focus-within:border-ring [&_[data-slot=input-group]]:focus-within:ring-2 [&_[data-slot=input-group]]:focus-within:ring-ring/15"
            >
              {(attachments) => (
                <>
                  {attachments.files.length > 0 ? (
                    <PromptInputHeader className="border-b bg-muted/30 p-2.5">
                      {attachments.files.map((file) => (
                        <Attachment
                          key={file.id}
                          state="idle"
                          className="rounded-xl bg-background"
                        >
                          <AttachmentMedia
                            variant="image"
                            className="rounded-lg"
                          >
                            <img
                              src={file.url}
                              alt={file.filename ?? 'Dorm room'}
                            />
                          </AttachmentMedia>
                          <AttachmentContent>
                            <AttachmentTitle>
                              {file.filename ?? 'Dorm room photo'}
                            </AttachmentTitle>
                            <AttachmentDescription>
                              Ready to analyse
                            </AttachmentDescription>
                          </AttachmentContent>
                          <AttachmentActions>
                            <AttachmentAction
                              aria-label="Remove room photo"
                              className="rounded-full"
                              onClick={() => attachments.remove(file.id)}
                            >
                              <X />
                            </AttachmentAction>
                          </AttachmentActions>
                        </Attachment>
                      ))}
                    </PromptInputHeader>
                  ) : !hasRoomImage ? (
                    <PromptInputHeader className="border-b border-primary/15 bg-primary/5 p-3">
                      <div className="flex w-full items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                            <ImagePlus className="size-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-foreground">
                              Room photo required
                            </p>
                            <p
                              id="room-photo-requirement"
                              className="text-[11px] font-normal text-muted-foreground"
                            >
                              Upload a photo to enable the send button.
                            </p>
                          </div>
                        </div>
                        <PromptInputButton
                          variant="outline"
                          className="shrink-0 rounded-full border-primary/25 bg-background text-primary hover:bg-primary/10 hover:text-primary"
                          onClick={attachments.openFileDialog}
                        >
                          <ImagePlus />
                          Upload photo
                        </PromptInputButton>
                      </div>
                    </PromptInputHeader>
                  ) : null}

                  <form.Field name="text">
                    {(textField) => (
                      <PromptInputTextarea
                        attachments={attachments}
                        placeholder={
                          hasRoomImage
                            ? 'Ask for a revision, cheaper products, or a different direction…'
                            : "Describe how you'd like your dorm room to feel…"
                        }
                        value={textField.state.value}
                        onChange={(event) =>
                          textField.handleChange(event.currentTarget.value)
                        }
                        className="min-h-20 px-3.5 py-3 text-sm"
                      />
                    )}
                  </form.Field>

                  <PromptInputFooter className="flex-wrap border-t px-2.5 py-2">
                    <PromptInputTools className="flex-wrap">
                      {attachments.files.length === 0 && hasRoomImage ? (
                        <PromptInputButton
                          tooltip="Use a different photo"
                          className="rounded-full"
                          onClick={attachments.openFileDialog}
                        >
                          <ImagePlus />
                          <span className="hidden sm:inline">
                            Replace photo
                          </span>
                        </PromptInputButton>
                      ) : null}

                      <form.Field name="region">
                        {(regionField) => (
                          <Select
                            items={countrySelectItems}
                            value={regionField.state.value}
                            onValueChange={(nextRegion) => {
                              if (!nextRegion) return;

                              regionField.handleChange(nextRegion);
                            }}
                          >
                            <SelectTrigger
                              aria-label="Shopping region"
                              size="sm"
                              className="h-7 w-auto rounded-full border-border bg-card px-2.5 text-xs text-foreground hover:border-foreground/20 dark:bg-card dark:hover:bg-card"
                            >
                              <MapPin className="size-3.5 shrink-0 text-muted-foreground" />
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent align="start" className="rounded-lg">
                              {countryOptions.map((country) => (
                                <SelectItem
                                  key={country.name}
                                  value={country.name}
                                  className="rounded-md"
                                >
                                  {country.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      </form.Field>

                      <form.Field name="budget">
                        {(budgetField) => (
                          <div
                            className="flex h-7 cursor-text items-center gap-1.5 rounded-full border border-border bg-card px-2.5 text-xs text-foreground transition-colors hover:border-foreground/20 focus-within:border-ring focus-within:ring-1 focus-within:ring-ring/30"
                            onPointerDown={(event) => event.stopPropagation()}
                            onClick={(event) => {
                              event.stopPropagation();
                              event.currentTarget
                                .querySelector('input')
                                ?.focus();
                            }}
                          >
                            <DollarSign className="size-3.5 shrink-0 text-muted-foreground" />
                            <Input
                              type="number"
                              min="1"
                              max="1000000"
                              step="1"
                              value={budgetField.state.value ?? ''}
                              onChange={(event) => {
                                const nextBudget = event.currentTarget.value;
                                budgetField.handleChange(
                                  nextBudget ? Number(nextBudget) : null,
                                );
                              }}
                              className="h-auto w-16 border-0 bg-transparent p-0 text-xs text-foreground shadow-none [appearance:textfield] focus-visible:border-0 focus-visible:ring-0 dark:bg-transparent [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                              aria-label="Total budget"
                            />
                          </div>
                        )}
                      </form.Field>
                    </PromptInputTools>

                    <form.Subscribe
                      selector={(state) =>
                        [state.values.text, state.isSubmitting] as const
                      }
                    >
                      {([text, isSubmitting]) => {
                        const hasPhoto =
                          hasRoomImage || attachments.files.length > 0;
                        const hasMessage = text.trim().length > 0;

                        return (
                          <PromptInputSubmit
                            status={status}
                            onStop={onStop}
                            aria-describedby={
                              !hasPhoto ? 'room-photo-requirement' : undefined
                            }
                            aria-label={
                              !hasPhoto
                                ? 'Upload a room photo before sending'
                                : !hasMessage
                                  ? 'Write a message before sending'
                                  : undefined
                            }
                            disabled={
                              !isWorking &&
                              (isSubmitting || !hasPhoto || !hasMessage)
                            }
                            className="rounded-full"
                          />
                        );
                      }}
                    </form.Subscribe>
                  </PromptInputFooter>
                </>
              )}
            </PromptInput>
          )}
        </form.Field>

        <form.Subscribe
          selector={(state) =>
            getSubmitErrorMessage(state.errorMap.onSubmit) ??
            getErrorMessage(state.fieldMeta.files?.errors[0]) ??
            getErrorMessage(state.fieldMeta.text?.errors[0]) ??
            getErrorMessage(state.fieldMeta.budget?.errors[0]) ??
            getErrorMessage(state.fieldMeta.region?.errors[0]) ??
            getErrorMessage(state.fieldMeta.styleName?.errors[0])
          }
        >
          {(composerError) =>
            composerError ? (
              <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-[11px] text-destructive">
                {composerError}
              </p>
            ) : null
          }
        </form.Subscribe>
      </div>
    </div>
  );
}
