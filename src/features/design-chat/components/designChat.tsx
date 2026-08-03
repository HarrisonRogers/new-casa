import { useMemo, useRef } from 'react';
import { useChat } from '@ai-sdk/react';
import { useQuery } from 'convex/react';
import { DefaultChatTransport } from 'ai';
import { AlertCircle, Plus, RotateCcw, WandSparkles } from 'lucide-react';

import { api } from '../../../../convex/_generated/api';
import { SidebarTrigger } from '@/components/animate-ui/components/radix/sidebar';
import { Bubble, BubbleContent } from '@/components/ui/bubble';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '@/components/ui/messageScroller';
import { type DesignAgentUIMessage } from '@/features/design-chat/agents/designAgentTypes';
import {
  ChatComposer,
  type DesignComposerRequest,
} from '@/features/design-chat/components/chatComposer';
import { DesignMessage } from '@/features/design-chat/components/designMessage';

const styleSuggestions = [
  ['Warm minimal', 'Light wood + soft neutrals'],
  ['Japandi calm', 'Natural texture + clean lines'],
  ['Feng shui flow', 'Balance + restful room layout'],
  ['Soft industrial', 'Dark accents + cozy textiles'],
] as const;

export function DesignChat() {
  const currentUser = useQuery(api.users.queries.getCurrentUser.get);
  const defaultBudget = currentUser?.averageRoomBudget ?? 1200;
  const defaultRegion = currentUser?.country ?? 'New Zealand';
  const latestRequestOptions = useRef<
    Pick<DesignComposerRequest, 'budget' | 'region' | 'styleName'>
  >({
    budget: defaultBudget,
    region: defaultRegion,
    styleName: undefined as string | undefined,
  });
  const transport = useMemo(
    () =>
      new DefaultChatTransport<DesignAgentUIMessage>({
        api: '/api/design-chat',
        prepareSendMessagesRequest: ({
          id,
          messages,
          body,
          trigger,
          messageId,
        }) => ({
          body: {
            ...body,
            id,
            messages: compactDesignMessages(messages),
            trigger,
            messageId,
          },
        }),
      }),
    [],
  );
  const {
    messages,
    sendMessage,
    status,
    stop,
    error,
    clearError,
    setMessages,
    regenerate,
  } = useChat<DesignAgentUIMessage>({
    transport,
    throttle: 50,
  });

  const hasRoomImage = messages.some(
    (message) =>
      message.role === 'user' &&
      message.parts.some(
        (part) => part.type === 'file' && part.mediaType.startsWith('image/'),
      ),
  );
  const isWorking = status === 'submitted' || status === 'streaming';

  const submitRequest = async (request: DesignComposerRequest) => {
    latestRequestOptions.current = {
      budget: request.budget,
      region: request.region,
      styleName: request.styleName,
    };
    clearError();
    await sendMessage(
      {
        text: request.text,
        files: request.files,
      },
      {
        body: {
          budget: request.budget,
          region: request.region,
          styleName: request.styleName,
        },
      },
    );
  };

  const startNewDesign = async () => {
    if (isWorking) {
      await stop();
    }

    clearError();
    setMessages([]);
  };

  return (
    <main className="flex min-h-svh flex-1 flex-col overflow-hidden bg-background">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border/70 bg-background/80 px-3 backdrop-blur md:px-5">
        <SidebarTrigger />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-sm font-semibold">Dorm room designer</h1>
          <p className="truncate text-xs text-muted-foreground">
            Luna plans with real products, then GPT Image 2 renders
          </p>
        </div>
        <Button
          variant="outline"
          className="rounded-full"
          onClick={() => void startNewDesign()}
        >
          <Plus />
          <span className="hidden sm:inline">New design</span>
        </Button>
      </header>

      <section
        role="region"
        aria-label="Design conversation"
        className="min-h-0 flex-1"
      >
        <MessageScrollerProvider autoScroll scrollPreviousItemPeek={72}>
          <MessageScroller>
            <MessageScrollerViewport>
              <MessageScrollerContent
                role="log"
                aria-live="polite"
                aria-busy={isWorking}
                aria-relevant="additions"
                className="mx-auto w-full max-w-4xl px-4 py-8 md:px-8 md:py-10"
              >
                {messages.length === 0 ? <DormRoomEmptyState /> : null}

                {messages.map((message, index) => (
                  <MessageScrollerItem
                    key={message.id}
                    scrollAnchor={message.role === 'user'}
                  >
                    <DesignMessage
                      message={message}
                      roomImageUrl={findRoomImageBefore(messages, index)}
                    />
                  </MessageScrollerItem>
                ))}

                {error ? (
                  <MessageScrollerItem>
                    <Bubble variant="destructive" className="max-w-full">
                      <BubbleContent className="flex w-full flex-col items-start gap-3 rounded-2xl p-4 sm:flex-row sm:items-center">
                        <AlertCircle className="size-4 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium">
                            The design run stopped
                          </p>
                          <p className="mt-0.5 text-xs opacity-80">
                            {error.message}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-full"
                          onClick={() => {
                            clearError();
                            void regenerate({
                              body: latestRequestOptions.current,
                            });
                          }}
                        >
                          <RotateCcw />
                          Try again
                        </Button>
                      </BubbleContent>
                    </Bubble>
                  </MessageScrollerItem>
                ) : null}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton className="bottom-5 rounded-full shadow-md" />
          </MessageScroller>
        </MessageScrollerProvider>
      </section>

      <ChatComposer
        status={status}
        hasRoomImage={hasRoomImage}
        defaultBudget={defaultBudget}
        defaultRegion={defaultRegion}
        onSubmit={submitRequest}
        onStop={() => void stop()}
      />
    </main>
  );
}

function DormRoomEmptyState() {
  return (
    <Empty className="m-auto max-w-2xl border-0 py-12">
      <EmptyHeader className="max-w-xl">
        <EmptyMedia
          variant="icon"
          className="mb-3 size-12 rounded-2xl border border-primary/15 bg-primary/10 text-primary shadow-sm [&_svg]:size-6"
        >
          <WandSparkles />
        </EmptyMedia>
        <EmptyTitle className="font-heading text-2xl font-semibold tracking-tight md:text-3xl">
          Let&apos;s make your dorm feel like home
        </EmptyTitle>
        <EmptyDescription className="mt-1 max-w-lg text-sm leading-6 md:text-base">
          Upload a clear room photo and describe the look you want. The design
          will be grounded in affordable products you can actually buy.
        </EmptyDescription>
      </EmptyHeader>

      <div className="mt-3 grid w-full max-w-xl gap-2 text-left sm:grid-cols-2">
        {styleSuggestions.map(([name, detail]) => (
          <div
            key={name}
            className="rounded-xl border border-border/80 bg-card px-3 py-2.5 shadow-sm"
          >
            <p className="text-xs font-semibold">{name}</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">{detail}</p>
          </div>
        ))}
      </div>
    </Empty>
  );
}

function findRoomImageBefore(
  messages: DesignAgentUIMessage[],
  messageIndex: number,
) {
  for (let index = messageIndex; index >= 0; index -= 1) {
    const imagePart = messages[index].parts.find(
      (part) => part.type === 'file' && part.mediaType.startsWith('image/'),
    );

    if (imagePart?.type === 'file') {
      return imagePart.url;
    }
  }

  return undefined;
}

function compactDesignMessages(messages: DesignAgentUIMessage[]) {
  let latestImageLocation: string | undefined;

  for (
    let messageIndex = messages.length - 1;
    messageIndex >= 0 && latestImageLocation === undefined;
    messageIndex -= 1
  ) {
    const parts = messages[messageIndex].parts;

    for (let partIndex = parts.length - 1; partIndex >= 0; partIndex -= 1) {
      const part = parts[partIndex];

      if (part.type === 'file' && part.mediaType.startsWith('image/')) {
        latestImageLocation = `${messageIndex}:${partIndex}`;
        break;
      }
    }
  }

  return messages.map((message, messageIndex) => ({
    ...message,
    parts: message.parts
      .filter(
        (part, partIndex) =>
          part.type !== 'file' ||
          !part.mediaType.startsWith('image/') ||
          `${messageIndex}:${partIndex}` === latestImageLocation,
      )
      .map((part) =>
        part.type === 'tool-renderRoomDesign' &&
        part.state === 'output-available'
          ? {
              ...part,
              output: {
                ...part.output,
                base64: '',
              },
            }
          : part,
      ),
  }));
}
