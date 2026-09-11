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
  defaultImage?: 'design' | 'original';
  generatedLabel?: string;
  generatedImageUrl: string | null;
  imageAlt: string;
  originalLabel?: string;
  originalImageAlt?: string;
  originalImageUrl: string | null;
}

export function DesignImageComparison({
  actions,
  defaultImage = 'design',
  generatedLabel = 'New design',
  generatedImageUrl,
  imageAlt,
  originalLabel = 'Original room',
  originalImageAlt = 'Original uploaded room',
  originalImageUrl,
}: DesignImageComparisonProps) {
  return (
    <section className="contents" aria-label="Image comparison">
      <Tabs className="contents" defaultValue={defaultImage}>
        <TabsList
          aria-label="Choose an image"
          className="grid w-full grid-cols-2 sm:w-80"
        >
          <TabsTab value="design">
            <Sparkles />
            {generatedLabel}
          </TabsTab>
          <TabsTab value="original">{originalLabel}</TabsTab>
        </TabsList>
        <TabsPanels className="relative min-w-0 overflow-hidden rounded-2xl border border-border bg-neutral-950 shadow-sm">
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
              alt={originalImageAlt}
              imageUrl={originalImageUrl}
            />
          </TabsPanel>
        </TabsPanels>
      </Tabs>
    </section>
  );
}
