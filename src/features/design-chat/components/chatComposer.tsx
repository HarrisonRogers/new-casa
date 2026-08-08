import { useEffect, useRef, useState } from 'react';
import { DollarSign, ImagePlus, MapPin, X } from 'lucide-react';
import { type ChatStatus, type FileUIPart } from 'ai';

import {
  PromptInput,
  PromptInputButton,
  PromptInputFooter,
  PromptInputHeader,
  type PromptInputMessage,
  PromptInputProvider,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
  usePromptInputAttachments,
  usePromptInputController,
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
import { countryOptions } from '@/features/onboarding/onboardingOptions';

const countrySelectItems = countryOptions.map((option) => ({
  label: option.name,
  value: option.name,
}));

export interface DesignComposerRequest {
  text: string;
  files: FileUIPart[];
  budget: number;
  region: string;
  styleName?: string;
}

interface ChatComposerProps {
  status: ChatStatus;
  hasRoomImage: boolean;
  defaultBudget: number;
  defaultRegion: string;
  onSubmit: (request: DesignComposerRequest) => Promise<void>;
  onStop: () => void;
}

export function ChatComposer(props: ChatComposerProps) {
  return (
    <PromptInputProvider>
      <ComposerContent {...props} />
    </PromptInputProvider>
  );
}

function ComposerContent({
  status,
  hasRoomImage,
  defaultBudget,
  defaultRegion,
  onSubmit,
  onStop,
}: ChatComposerProps) {
  const controller = usePromptInputController();
  const attachments = usePromptInputAttachments();
  const [selectedStyle, setSelectedStyle] = useState<StyleOption>();
  const [region, setRegion] = useState(defaultRegion);
  const [budget, setBudget] = useState(String(defaultBudget));
  const [composerError, setComposerError] = useState('');
  const hasEditedRegion = useRef(false);
  const hasEditedBudget = useRef(false);

  useEffect(() => {
    if (!hasEditedRegion.current) {
      setRegion(defaultRegion);
    }
  }, [defaultRegion]);

  useEffect(() => {
    if (!hasEditedBudget.current) {
      setBudget(String(defaultBudget));
    }
  }, [defaultBudget]);

  const selectStyle = (style: StyleOption) => {
    setSelectedStyle(style);
    controller.textInput.setInput(style.prompt);
  };

  const submitRequest = async (message: PromptInputMessage) => {
    const text = message.text.trim();
    const parsedBudget = Number(budget);

    if (!hasRoomImage && message.files.length === 0) {
      setComposerError('Upload a clear room photo before sending.');
      throw new Error('A room image is required.');
    }

    if (!text) {
      setComposerError('Describe how you want the room to feel.');
      throw new Error('A design brief is required.');
    }

    setComposerError('');
    await onSubmit({
      text,
      files: message.files,
      budget:
        Number.isFinite(parsedBudget) && parsedBudget > 0
          ? parsedBudget
          : defaultBudget,
      region: region.trim() || defaultRegion,
      styleName: selectedStyle?.name,
    });
    setSelectedStyle(undefined);
  };

  const hasPhoto = hasRoomImage || attachments.files.length > 0;
  const hasMessage = controller.textInput.value.trim().length > 0;
  const isWorking = status === 'submitted' || status === 'streaming';

  return (
    <div className="border-t border-border/70 bg-background/95 px-4 pb-4 pt-3 backdrop-blur md:px-8 md:pb-6">
      <div className="mx-auto max-w-4xl">
        <div className="mb-3 flex gap-2 overflow-x-auto pb-1 scrollbar-none [&::-webkit-scrollbar]:hidden">
          {styleOptions.map((style) => (
            <button
              key={style.id}
              type="button"
              aria-pressed={selectedStyle?.id === style.id}
              onClick={() => selectStyle(style)}
              className={cn(
                'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                selectedStyle?.id === style.id
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border bg-background text-muted-foreground hover:border-foreground/20 hover:text-foreground',
              )}
            >
              {style.name}
            </button>
          ))}
        </div>

        <PromptInput
          accept="image/png,image/jpeg,image/webp"
          maxFiles={1}
          maxFileSize={12 * 1024 * 1024}
          globalDrop
          onError={(error) => setComposerError(error.message)}
          onSubmit={submitRequest}
          className="[&_[data-slot=input-group]]:rounded-2xl [&_[data-slot=input-group]]:border-border **:data-[slot=input-group]:bg-card [&_[data-slot=input-group]]:shadow-[0_16px_50px_-28px_rgba(0,0,0,0.35)] [&_[data-slot=input-group]]:has-disabled:bg-card [&_[data-slot=input-group]]:has-disabled:opacity-100 [&_[data-slot=input-group]]:focus-within:border-ring [&_[data-slot=input-group]]:focus-within:ring-2 [&_[data-slot=input-group]]:focus-within:ring-ring/15"
        >
          {attachments.files.length > 0 ? (
            <PromptInputHeader className="border-b bg-muted/30 p-2.5">
              {attachments.files.map((file) => (
                <Attachment
                  key={file.id}
                  state="idle"
                  className="rounded-xl bg-background"
                >
                  <AttachmentMedia variant="image" className="rounded-lg">
                    <img src={file.url} alt={file.filename ?? 'Dorm room'} />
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

          <PromptInputTextarea
            placeholder={
              hasRoomImage
                ? 'Ask for a revision, cheaper products, or a different direction…'
                : "Describe how you'd like your dorm room to feel…"
            }
            className="min-h-20 px-3.5 py-3 text-sm"
          />

          <PromptInputFooter className="flex-wrap border-t px-2.5 py-2">
            <PromptInputTools className="flex-wrap">
              {attachments.files.length === 0 && hasRoomImage ? (
                <PromptInputButton
                  tooltip="Use a different photo"
                  className="rounded-full"
                  onClick={attachments.openFileDialog}
                >
                  <ImagePlus />
                  <span className="hidden sm:inline">Replace photo</span>
                </PromptInputButton>
              ) : null}

              <Select
                items={countrySelectItems}
                value={region}
                onValueChange={(nextRegion) => {
                  if (!nextRegion) return;

                  hasEditedRegion.current = true;
                  setRegion(nextRegion);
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

              <div
                className="flex h-7 cursor-text items-center gap-1.5 rounded-full border border-border bg-card px-2.5 text-xs text-foreground transition-colors hover:border-foreground/20 focus-within:border-ring focus-within:ring-1 focus-within:ring-ring/30"
                onPointerDown={(event) => event.stopPropagation()}
                onClick={(event) => {
                  event.stopPropagation();
                  event.currentTarget.querySelector('input')?.focus();
                }}
              >
                <DollarSign className="size-3.5 shrink-0 text-muted-foreground" />
                <Input
                  type="number"
                  min="1"
                  step="1"
                  value={budget}
                  onChange={(event) => {
                    hasEditedBudget.current = true;
                    setBudget(event.target.value);
                  }}
                  className="h-auto w-16 border-0 bg-transparent p-0 text-xs text-foreground shadow-none [appearance:textfield] focus-visible:border-0 focus-visible:ring-0 dark:bg-transparent [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  aria-label="Total budget"
                />
              </div>
            </PromptInputTools>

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
              disabled={!isWorking && (!hasPhoto || !hasMessage)}
              className="rounded-full"
            />
          </PromptInputFooter>
        </PromptInput>

        {composerError && (
          <p
            className={cn(
              'mt-2 flex items-center justify-center gap-1.5 text-center text-[11px] text-destructive',
            )}
          >
            {composerError}
          </p>
        )}
      </div>
    </div>
  );
}
