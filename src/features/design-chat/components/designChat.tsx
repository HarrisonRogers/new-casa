import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ImageIcon,
  Plus,
  Sparkles,
  WandSparkles,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { SidebarTrigger } from '@/components/animate-ui/components/radix/sidebar';
import { ChatComposer, type DesignRequest } from './chatComposer';

export function DesignChat() {
  const [requests, setRequests] = useState<DesignRequest[]>([]);
  const transcriptEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [requests]);

  return (
    <main className="flex min-h-svh flex-1 flex-col overflow-hidden bg-[radial-gradient(circle_at_top,oklch(0.98_0.018_160),transparent_32rem)]">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border/70 bg-background/80 px-3 backdrop-blur md:px-5">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-5" />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-sm font-semibold">
            Dorm room designer
          </h1>
          <p className="truncate text-xs text-muted-foreground">
            Upload a room, choose a direction, make it yours
          </p>
        </div>
        <Button
          variant="outline"
          className="rounded-full"
          onClick={() => setRequests([])}
        >
          <Plus />
          <span className="hidden sm:inline">New design</span>
        </Button>
      </header>

      <section
        role="region"
        aria-label="Design conversation"
        tabIndex={0}
        className="min-h-0 flex-1 overflow-y-auto outline-none"
      >
        <div
          role="log"
          aria-live="polite"
          aria-relevant="additions"
          className="mx-auto flex min-h-full max-w-3xl flex-col px-4 py-8 md:px-8 md:py-12"
        >
          <div className="mb-8 flex flex-col items-center text-center">
            <div className="mb-5 flex size-12 items-center justify-center rounded-2xl border border-primary/15 bg-primary/10 text-primary shadow-sm">
              <WandSparkles className="size-6" />
            </div>
            <h2 className="font-heading text-2xl font-semibold tracking-tight md:text-3xl">
              Let&apos;s make your dorm feel like home
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground md:text-base">
              Send a clear photo of your room and describe the look you want.
              We&apos;ll shape the design around the space you already have.
            </p>
          </div>

          <div className="flex items-start gap-3">
            <div className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Sparkles className="size-4" />
            </div>
            <div className="max-w-xl rounded-2xl rounded-tl-md border bg-card p-4 shadow-sm">
              <p className="text-sm leading-6">
                Start with a style below, or write your own. You could try warm
                minimal, Japandi calm, feng shui flow, or soft industrial.
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {[
                  ['Warm minimal', 'Light wood + soft neutrals'],
                  ['Japandi calm', 'Natural texture + clean lines'],
                  ['Feng shui flow', 'Balance + restful room layout'],
                  ['Soft industrial', 'Dark accents + cozy textiles'],
                ].map(([name, detail]) => (
                  <div
                    key={name}
                    className="rounded-xl border border-border/80 bg-muted/35 px-3 py-2.5"
                  >
                    <p className="text-xs font-semibold">{name}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {requests.map((request, index) => (
            <div key={`${request.fileName}-${index}`} className="mt-8">
              <div className="ml-auto max-w-xl rounded-2xl rounded-tr-md bg-foreground p-2 text-background shadow-sm">
                <div className="overflow-hidden rounded-xl bg-muted">
                  <img
                    src={request.imageUrl}
                    alt="Uploaded dorm room"
                    className="max-h-80 w-full object-cover"
                  />
                </div>
                <div className="px-2 pb-2 pt-3">
                  {request.styleName ? (
                    <div className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-background/65">
                      <ImageIcon className="size-3" />
                      {request.styleName}
                    </div>
                  ) : null}
                  <p className="text-sm leading-6">{request.prompt}</p>
                </div>
              </div>

              <div className="mt-6 flex items-start gap-3">
                <div className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Sparkles className="size-4" />
                </div>
                <div className="max-w-xl rounded-2xl rounded-tl-md border bg-card p-4 shadow-sm">
                  <p className="text-sm font-medium">Your brief is ready</p>
                  <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                    I&apos;ve paired your dorm photo with this style direction.
                    Product selection and image generation will plug into this
                    conversation next.
                  </p>
                  <div className="mt-3 flex items-center gap-2 text-xs font-medium text-primary">
                    <span className="flex size-5 items-center justify-center rounded-full bg-primary/10">
                      <Check className="size-3" />
                    </span>
                    Photo and style captured
                  </div>
                </div>
              </div>
            </div>
          ))}

          <div ref={transcriptEndRef} />
        </div>
      </section>

      <ChatComposer onSubmit={(request) => setRequests((items) => [...items, request])} />
    </main>
  );
}


