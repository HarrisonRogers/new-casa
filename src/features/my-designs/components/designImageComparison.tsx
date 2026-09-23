import { ImageOff, Sparkles, LoaderCircle } from 'lucide-react';

import {
  Tabs,
  TabsList,
  TabsPanel,
  TabsPanels,
  TabsTab,
} from '@/components/animate-ui/components/base/tabs';

interface ComparisonImageProps {
  alt: string;
  imageUrl: string | null;
}

function ComparisonImage({ alt, imageUrl }: ComparisonImageProps) {
  return (
    <figure>
      <div className="relative flex min-h-64 items-center justify-center overflow-hidden bg-neutral-950 sm:min-h-96">
        {imageUrl ? (
          <img
            alt={alt}
            className="max-h-[min(72vh,56rem)] w-full object-contain"
            src={imageUrl}
          />
        ) : (
          <div className="flex min-h-64 w-full flex-col items-center justify-center gap-2 text-neutral-400 sm:min-h-96">
            <ImageOff className="size-6" />
            <span className="text-sm">Image unavailable</span>
          </div>
        )}
      </div>
    </figure>
  );
}

interface DesignImageComparisonProps {
  actions?: React.ReactNode;
  generatedImageUrl: string | null;
  imageAlt: string;
  originalImageUrl: string | null;
  isGenerating?: boolean;
  isSelectingVersion?: boolean;
}

export function DesignImageComparison({
  actions,
  generatedImageUrl,
  imageAlt,
  originalImageUrl,
  isGenerating,
  isSelectingVersion,
}: DesignImageComparisonProps) {
  return (
    <section className="contents" aria-label="Compare space designs">
      <Tabs key={generatedImageUrl} className="contents" defaultValue="design">
        <TabsList
          aria-label="Choose a space image"
          className="h-auto w-full gap-1 rounded-xl border p-1 sm:w-fit"
          highlightClassName="rounded-lg"
        >
          <TabsTab value="design" className="h-8 rounded-lg px-3 text-xs">
            <Sparkles />
            New design
          </TabsTab>
          <TabsTab value="original" className="h-8 rounded-lg px-3 text-xs">
            Original space
          </TabsTab>
        </TabsList>
        <TabsPanels className="relative min-w-0 overflow-hidden rounded-2xl border border-border bg-neutral-950 shadow-sm">
          {(isGenerating || isSelectingVersion) && (
            <div
              className="absolute bottom-3 left-3 z-20 flex items-center gap-2 rounded-full bg-black/70 px-3 py-2 text-xs text-white backdrop-blur-sm"
              role="status"
            >
              <LoaderCircle className="size-3.5 animate-spin" />
              {isGenerating ? 'Refining your space…' : 'Loading version…'}
            </div>
          )}
          {actions ? (
            <div className="absolute top-3 right-3 z-20">{actions}</div>
          ) : null}
          <TabsPanel value="design">
            <ComparisonImage alt={imageAlt} imageUrl={generatedImageUrl} />
          </TabsPanel>
          <TabsPanel value="original">
            <ComparisonImage
              alt="Original uploaded space"
              imageUrl={originalImageUrl}
            />
          </TabsPanel>
        </TabsPanels>
      </Tabs>
    </section>
  );
}
