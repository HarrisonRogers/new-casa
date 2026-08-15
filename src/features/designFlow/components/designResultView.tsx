import { useState } from 'react';
import {
  Download,
  ExternalLink,
  ImageIcon,
  Plus,
  ShoppingBag,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  type Product,
  type RenderedDesign,
} from '@/features/design-chat/schemas/designSchemas';
import { formatCurrency } from '@/lib/formatNumber';
import { cn } from '@/lib/utils';

interface DesignResultViewProps {
  originalImageUrl: string;
  products: Product[];
  result: RenderedDesign;
  onStartOver: () => void;
}

export function DesignResultView({
  originalImageUrl,
  products,
  result,
  onStartOver,
}: DesignResultViewProps) {
  const [showOriginal, setShowOriginal] = useState(false);
  const generatedImageUrl = `data:${result.mediaType};base64,${result.base64}`;
  const displayedImageUrl = showOriginal ? originalImageUrl : generatedImageUrl;
  const usedProducts = products.filter((product) =>
    result.productIds.includes(product.id),
  );
  const estimatedTotal = usedProducts.reduce(
    (total, product) => total + product.price,
    0,
  );
  const currency = usedProducts.every(
    (product) => product.currency === usedProducts[0]?.currency,
  )
    ? usedProducts[0]?.currency
    : undefined;
  const extension =
    result.mediaType === 'image/png'
      ? 'png'
      : result.mediaType === 'image/webp'
        ? 'webp'
        : 'jpg';

  return (
    <main className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-neutral-950 text-white">
      <div className="absolute inset-0">
        <img
          src={displayedImageUrl}
          alt={showOriginal ? 'Original uploaded room' : result.alt}
          className="size-full object-contain"
        />
        <div className="absolute inset-0 bg-linear-to-b from-black/55 via-transparent to-black/80" />
      </div>

      <header className="relative z-10 flex flex-wrap items-start justify-between gap-3 p-4 sm:p-6">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/65">
            Your completed design
          </p>
          <h1 className="mt-1 font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            {showOriginal ? 'Your original room' : 'Your redesigned room'}
          </h1>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <div className="flex rounded-full border border-white/20 bg-black/35 p-1 backdrop-blur-md">
            <button
              aria-pressed={!showOriginal}
              className={cn(
                'rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
                showOriginal
                  ? 'text-white/70 hover:text-white'
                  : 'bg-white text-black',
              )}
              onClick={() => setShowOriginal(false)}
              type="button"
            >
              Design
            </button>
            <button
              aria-pressed={showOriginal}
              className={cn(
                'rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
                showOriginal
                  ? 'bg-white text-black'
                  : 'text-white/70 hover:text-white',
              )}
              onClick={() => setShowOriginal(true)}
              type="button"
            >
              Original
            </button>
          </div>
          <Button
            className="rounded-full border-white/20 bg-black/35 text-white backdrop-blur-md hover:bg-black/55 hover:text-white"
            render={
              <a
                href={generatedImageUrl}
                download={`room-design.${extension}`}
              />
            }
            variant="outline"
          >
            <Download />
            <span className="hidden sm:inline">Download</span>
          </Button>
          <Button
            className="rounded-full bg-white text-black hover:bg-white/85"
            onClick={onStartOver}
            type="button"
          >
            <Plus />
            New design
          </Button>
        </div>
      </header>

      <div className="relative z-10 mt-auto p-3 sm:p-5">
        <section className="mx-auto max-w-7xl rounded-2xl border border-white/15 bg-black/55 p-3 shadow-2xl backdrop-blur-xl sm:p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2">
              <ShoppingBag className="size-4 text-white/75" />
              <p className="text-xs font-semibold">
                {usedProducts.length} product
                {usedProducts.length === 1 ? '' : 's'} used in this design
              </p>
            </div>
            {currency ? (
              <p className="text-xs text-white/65">
                Estimated total:{' '}
                <span className="font-semibold text-white">
                  {formatCurrency(estimatedTotal, currency)}
                </span>
              </p>
            ) : null}
          </div>

          {usedProducts.length > 0 ? (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {usedProducts.map((product) => (
                <a
                  key={product.id}
                  href={product.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-64 shrink-0 items-center gap-3 rounded-xl border border-white/10 bg-white/10 p-2.5 transition-colors hover:bg-white/15"
                >
                  <span className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white/10">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt=""
                        className="size-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="size-4 text-white/55" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-medium">
                      {product.name}
                    </span>
                    <span className="mt-1 block truncate text-[10px] text-white/55">
                      {product.retailer}
                    </span>
                    <span className="mt-1 block text-xs font-semibold">
                      {formatCurrency(product.price, product.currency)}
                    </span>
                  </span>
                  <ExternalLink className="size-3.5 shrink-0 text-white/45" />
                </a>
              ))}
            </div>
          ) : (
            <p className="px-1 text-xs text-white/60">
              Product references are unavailable for this render.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
