import { type SourceUrlUIPart } from 'ai';
import { AlertCircle, Sparkles } from 'lucide-react';
import { type ReactNode } from 'react';

import {
  Source,
  Sources,
  SourcesContent,
  SourcesTrigger,
} from '@/components/ai-elements/sources';
import {
  Tool,
  ToolContent,
  ToolHeader,
  type ToolPart,
} from '@/components/ai-elements/tool';
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from '@/components/ui/attachment';
import { Bubble, BubbleContent } from '@/components/ui/bubble';
import { Marker, MarkerContent, MarkerIcon } from '@/components/ui/marker';
import {
  Message,
  MessageAvatar,
  MessageContent,
} from '@/components/ui/message';
import { Spinner } from '@/components/ui/spinner';
import { type DesignAgentUIMessage } from '@/features/design-chat/agents/designAgentTypes';
import { DesignPlanCard } from '@/features/design-chat/components/designPlanCard';
import { GeneratedRoomResult } from '@/features/design-chat/components/generatedRoomResult';
import { ProductResults } from '@/features/design-chat/components/productResults';
import { RoomAnalysisCard } from '@/features/design-chat/components/roomAnalysisCard';

export function DesignMessage({
  message,
  roomImageUrl,
}: {
  message: DesignAgentUIMessage;
  roomImageUrl?: string;
}) {
  if (message.role === 'user') {
    const files = message.parts.filter((part) => part.type === 'file');
    const text = message.parts
      .filter((part) => part.type === 'text')
      .map((part) => part.text)
      .join('\n');

    return (
      <Message align="end">
        <MessageContent className="max-w-xl">
          {files.map((file, index) => (
            <Attachment
              key={`${file.filename ?? 'room-image'}-${index}`}
              orientation="vertical"
              className="w-full overflow-hidden rounded-2xl border-0 bg-foreground text-background"
            >
              <AttachmentMedia
                variant="image"
                className="aspect-[3/2] w-full rounded-xl opacity-100"
              >
                <img
                  src={file.url}
                  alt={file.filename ?? 'Uploaded dorm bedroom'}
                  className="size-full object-cover"
                />
              </AttachmentMedia>
              <AttachmentContent className="w-full px-2 pb-2">
                <AttachmentTitle className="text-background">
                  {file.filename ?? 'Dorm bedroom photo'}
                </AttachmentTitle>
                <AttachmentDescription className="text-background/60">
                  Included in this design request
                </AttachmentDescription>
              </AttachmentContent>
            </Attachment>
          ))}
          <Bubble align="end" className="max-w-full">
            <BubbleContent className="rounded-2xl rounded-tr-md px-4 py-3 text-sm leading-6">
              {text}
            </BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
    );
  }

  const verifiedProductsPart = message.parts.find(
    (part) =>
      part.type === 'tool-verifyProductListings' &&
      part.state === 'output-available',
  );
  const verifiedProducts =
    verifiedProductsPart?.state === 'output-available'
      ? verifiedProductsPart.output.products
      : [];
  const sourceParts = message.parts.filter(
    (part): part is SourceUrlUIPart =>
      part.type === 'source-url' && isSafeSourceUrl(part.url),
  );

  return (
    <Message>
      <MessageAvatar className="size-8 bg-primary text-primary-foreground">
        <Sparkles className="size-4" />
      </MessageAvatar>
      <MessageContent className="gap-4">
        {message.parts.map((part, index) => {
          const key = `${message.id}-${index}`;

          switch (part.type) {
            case 'text':
              return part.text ? (
                <Bubble key={key} variant="ghost">
                  <BubbleContent className="text-sm leading-6">
                    {part.text}
                  </BubbleContent>
                </Bubble>
              ) : null;

            case 'tool-analyzeDormRoom':
              return (
                <DesignToolFrame
                  key={part.toolCallId}
                  part={part}
                  title="Analyse dorm room"
                  runningLabel="Looking closely at the room, layout, and constraints…"
                >
                  {part.state === 'output-available' ? (
                    <RoomAnalysisCard analysis={part.output} />
                  ) : null}
                </DesignToolFrame>
              );

            case 'tool-searchAffordableProducts':
              return (
                <DesignToolFrame
                  key={part.toolCallId}
                  part={part}
                  title="Search affordable products"
                  runningLabel="Searching current affordable retailer listings…"
                >
                  {part.state === 'output-available' ? (
                    <ProductResults
                      title={`${part.output.products.length} product candidates`}
                      summary={part.output.querySummary}
                      products={part.output.products}
                      sourceUrls={part.output.sourceUrls}
                      currency={part.output.currency}
                    />
                  ) : null}
                </DesignToolFrame>
              );

            case 'tool-verifyProductListings':
              return (
                <DesignToolFrame
                  key={part.toolCallId}
                  part={part}
                  title="Verify retailer listings"
                  runningLabel="Checking price, dimensions, availability, and links…"
                >
                  {part.state === 'output-available' ? (
                    <ProductResults
                      title="Verified product manifest"
                      summary={part.output.summary}
                      products={part.output.products}
                      sourceUrls={part.output.sourceUrls}
                      estimatedTotal={part.output.estimatedTotal}
                      currency={part.output.currency}
                    />
                  ) : null}
                </DesignToolFrame>
              );

            case 'tool-createRoomDesignPlan':
              return (
                <DesignToolFrame
                  key={part.toolCallId}
                  part={part}
                  title="Create room design plan"
                  runningLabel="Mapping the verified products into the photographed room…"
                >
                  {part.state === 'output-available' ? (
                    <DesignPlanCard plan={part.output} />
                  ) : null}
                </DesignToolFrame>
              );

            case 'tool-renderRoomDesign':
              if (
                part.state === 'input-streaming' ||
                part.state === 'input-available'
              ) {
                return (
                  <div
                    key={part.toolCallId}
                    className="overflow-hidden rounded-2xl border bg-card"
                  >
                    <Marker role="status" className="p-4">
                      <MarkerIcon>
                        <Spinner />
                      </MarkerIcon>
                      <MarkerContent className="shimmer">
                        GPT Image 2 is redesigning the room…
                      </MarkerContent>
                    </Marker>
                    <div className="aspect-[3/2] animate-pulse bg-muted/70" />
                  </div>
                );
              }

              if (part.state === 'output-available') {
                return (
                  <GeneratedRoomResult
                    key={part.toolCallId}
                    result={part.output}
                    products={verifiedProducts}
                    originalImageUrl={roomImageUrl}
                  />
                );
              }

              return (
                <ToolError key={part.toolCallId} message={getToolError(part)} />
              );

            case 'source-url':
            case 'source-document':
            case 'step-start':
            case 'file':
            case 'reasoning':
            case 'dynamic-tool':
              return null;

            default:
              return null;
          }
        })}

        {sourceParts.length > 0 ? (
          <Sources>
            <SourcesTrigger count={sourceParts.length} />
            <SourcesContent>
              {sourceParts.map((source) => (
                <Source
                  key={source.sourceId}
                  href={source.url}
                  title={source.title ?? source.url}
                />
              ))}
            </SourcesContent>
          </Sources>
        ) : null}
      </MessageContent>
    </Message>
  );
}

function DesignToolFrame({
  part,
  title,
  runningLabel,
  children,
}: {
  part: ToolPart;
  title: string;
  runningLabel: string;
  children: ReactNode;
}) {
  return (
    <Tool
      defaultOpen={
        part.state === 'input-available' ||
        part.state === 'input-streaming' ||
        part.state === 'output-available' ||
        part.state === 'output-error'
      }
      className="mb-0 overflow-hidden rounded-2xl bg-card shadow-sm"
    >
      {part.type === 'dynamic-tool' ? (
        <ToolHeader
          type={part.type}
          state={part.state}
          toolName={part.toolName}
          title={title}
        />
      ) : (
        <ToolHeader type={part.type} state={part.state} title={title} />
      )}
      <ToolContent className="border-t p-3 md:p-4">
        {part.state === 'input-available' ||
        part.state === 'input-streaming' ? (
          <Marker role="status">
            <MarkerIcon>
              <Spinner />
            </MarkerIcon>
            <MarkerContent className="shimmer">{runningLabel}</MarkerContent>
          </Marker>
        ) : part.state === 'output-error' ? (
          <ToolError message={part.errorText} />
        ) : (
          children
        )}
      </ToolContent>
    </Tool>
  );
}

function ToolError({ message }: { message: string }) {
  return (
    <Bubble variant="destructive" className="max-w-full">
      <BubbleContent className="flex w-full items-start gap-2 rounded-xl p-3">
        <AlertCircle className="mt-0.5 size-4 shrink-0" />
        <span>{message}</span>
      </BubbleContent>
    </Bubble>
  );
}

function getToolError(part: ToolPart) {
  if (part.state === 'output-error') {
    return part.errorText;
  }

  if (part.state === 'output-denied') {
    return 'This tool was not allowed to run.';
  }

  return 'The room render did not complete.';
}

function isSafeSourceUrl(value: string) {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}
