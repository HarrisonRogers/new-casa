import { ImageOff, Sparkles } from 'lucide-react';

import {
  Tabs,
  TabsList,
  TabsPanel,
  TabsPanels,
  TabsTab,
} from '@/components/animate-ui/components/base/tabs';

interface DesignImageComparisonProps {
  generatedImageUrl: string | null;
  imageAlt: string;
  originalImageUrl: string | null;
}

export function DesignImageComparison({
  generatedImageUrl,
  imageAlt,
  originalImageUrl,
}: DesignImageComparisonProps) {
  return (
    <section aria-labelledby="comparison-heading">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Before and after
          </p>
          <h2
            className="mt-1 font-heading text-xl font-semibold"
            id="comparison-heading"
          >
            See the transformation
          </h2>
        </div>
      </div>

      <Tabs className="gap-4" defaultValue="design">
        <TabsList
          aria-label="Choose a room image"
          className="grid w-full grid-cols-2 sm:w-80"
        >
          <TabsTab value="design">
            <Sparkles />
            New design
          </TabsTab>
          <TabsTab value="original">Original room</TabsTab>
        </TabsList>
        <TabsPanels className="overflow-hidden rounded-2xl border border-border bg-neutral-950 shadow-sm">
          <TabsPanel value="design">
            <ComparisonImage
              alt={imageAlt}
              imageUrl={generatedImageUrl}
              label="New design"
              isGenerated
            />
          </TabsPanel>
          <TabsPanel value="original">
            <ComparisonImage
              alt="Original uploaded room"
              imageUrl={originalImageUrl}
              label="Original room"
            />
          </TabsPanel>
        </TabsPanels>
      </Tabs>
    </section>
  );
}

interface ComparisonImageProps {
  alt: string;
  imageUrl: string | null;
  isGenerated?: boolean;
  label: string;
}

function ComparisonImage({
  alt,
  imageUrl,
  isGenerated = false,
  label,
}: ComparisonImageProps) {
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
        <figcaption className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/60 px-3 py-1.5 text-xs font-medium text-white shadow-sm backdrop-blur-md">
          {isGenerated ? <Sparkles className="size-3.5" /> : null}
          {label}
        </figcaption>
      </div>
    </figure>
  );
}
