import { ImageOff, Sparkles } from 'lucide-react';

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
  isGenerated?: boolean;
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
}

export function DesignImageComparison({
  actions,
  generatedImageUrl,
  imageAlt,
  originalImageUrl,
}: DesignImageComparisonProps) {
  return (
    <section className="contents" aria-labelledby="comparison-heading">
      <Tabs className="contents" defaultValue="design">
        <TabsList
          aria-label="Choose a room image"
          className="grid w-full grid-cols-2 sm:w-80 xl:col-start-1 xl:row-start-2"
        >
          <TabsTab value="design">
            <Sparkles />
            New design
          </TabsTab>
          <TabsTab value="original">Original room</TabsTab>
        </TabsList>
        <TabsPanels className="relative min-w-0 overflow-hidden rounded-2xl border border-border bg-neutral-950 shadow-sm xl:col-start-1 xl:row-start-3">
          {actions ? (
            <div className="absolute top-3 right-3 z-20">{actions}</div>
          ) : null}
          <TabsPanel value="design">
            <ComparisonImage
              alt={imageAlt}
              imageUrl={generatedImageUrl}
              isGenerated
            />
          </TabsPanel>
          <TabsPanel value="original">
            <ComparisonImage
              alt="Original uploaded room"
              imageUrl={originalImageUrl}
            />
          </TabsPanel>
        </TabsPanels>
      </Tabs>
    </section>
  );
}
