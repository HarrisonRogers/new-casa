import { useEffect, useRef, useState } from 'react';
import { DollarSign, ImagePlus, MapPin, Sparkles, X } from 'lucide-react';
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
import { cn } from '@/lib/utils';
import {
  styleOptions,
  type StyleOption,
} from '@/features/design-chat/styleOptions';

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

    if (!text) {
      setComposerError('Describe how you want the room to feel.');
      throw new Error('A design brief is required.');
    }

    if (!hasRoomImage && message.files.length === 0) {
      setComposerError('Add a clear dorm-room photo to begin.');
      throw new Error('A room image is required.');
    }

    if (!Number.isFinite(parsedBudget) || parsedBudget <= 0) {
      setComposerError('Enter a valid budget greater than zero.');
      throw new Error('A valid budget is required.');
    }

    setComposerError('');
    await onSubmit({
      text,
      files: message.files,
      budget: parsedBudget,
      region: region.trim() || 'New Zealand',
      styleName: selectedStyle?.name,
    });
    setSelectedStyle(undefined);
  };

  const canSubmit =
    controller.textInput.value.trim().length > 0 &&
    (hasRoomImage || attachments.files.length > 0) &&
    Number(budget) > 0;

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
          className="[&_[data-slot=input-group]]:rounded-2xl [&_[data-slot=input-group]]:border-border [&_[data-slot=input-group]]:bg-card [&_[data-slot=input-group]]:shadow-[0_16px_50px_-28px_rgba(0,0,0,0.35)] [&_[data-slot=input-group]]:focus-within:border-ring [&_[data-slot=input-group]]:focus-within:ring-2 [&_[data-slot=input-group]]:focus-within:ring-ring/15"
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
              {attachments.files.length === 0 ? (
                <PromptInputButton
                  tooltip={
                    hasRoomImage
                      ? 'Use a different dorm photo'
                      : 'Add dorm photo'
                  }
                  className="rounded-full"
                  onClick={attachments.openFileDialog}
                >
                  <ImagePlus />
                  <span className="hidden sm:inline">
                    {hasRoomImage ? 'Replace photo' : 'Add photo'}
                  </span>
                </PromptInputButton>
              ) : null}

              <label className="flex h-7 items-center gap-1 rounded-full border bg-background px-2 text-xs text-muted-foreground">
                <MapPin className="size-3.5" />
                <span className="sr-only">Shopping region</span>
                <Input
                  value={region}
                  onChange={(event) => {
                    hasEditedRegion.current = true;
                    setRegion(event.target.value);
                  }}
                  className="h-6 w-24 border-0 bg-transparent p-0 text-xs shadow-none focus-visible:ring-0 sm:w-32"
                  aria-label="Shopping region"
                />
              </label>

              <label className="flex h-7 items-center gap-1 rounded-full border bg-background px-2 text-xs text-muted-foreground">
                <DollarSign className="size-3.5" />
                <span className="sr-only">Total budget</span>
                <Input
                  type="number"
                  min="1"
                  step="1"
                  value={budget}
                  onChange={(event) => {
                    hasEditedBudget.current = true;
                    setBudget(event.target.value);
                  }}
                  className="h-6 w-16 border-0 bg-transparent p-0 text-xs shadow-none focus-visible:ring-0"
                  aria-label="Total budget"
                />
              </label>
            </PromptInputTools>

            <PromptInputSubmit
              status={status}
              onStop={onStop}
              disabled={
                status !== 'submitted' && status !== 'streaming' && !canSubmit
              }
              className="rounded-full"
            />
          </PromptInputFooter>
        </PromptInput>

        <p
          className={cn(
            'mt-2 flex items-center justify-center gap-1.5 text-center text-[11px]',
            composerError ? 'text-destructive' : 'text-muted-foreground',
          )}
        >
          {composerError ? null : <Sparkles className="size-3" />}
          {composerError ||
            'Local prototype — chats are not saved and prices can change.'}
        </p>
      </div>
    </div>
  );
}
