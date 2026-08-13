import { Download, ExternalLink, ImageIcon, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  type Product,
  type RenderedDesign,
} from '@/features/design-chat/schemas/designSchemas';

export function GeneratedRoomResult({
  result,
  imageUrl,
  originalImageUrl,
  products,
}: {
  result: Omit<RenderedDesign, 'base64'> & { base64?: string };
  imageUrl?: string;
  originalImageUrl?: string;
  products: Product[];
}) {
  const generatedImageUrl =
    imageUrl ?? `data:${result.mediaType};base64,${result.base64 ?? ''}`;
  const downloadExtension =
    result.mediaType === 'image/png'
      ? 'png'
      : result.mediaType === 'image/webp'
        ? 'webp'
        : 'jpg';
  const usedProducts = products.filter((product) =>
    result.productIds.includes(product.id),
  );
  const estimatedProductTotal = usedProducts.reduce(
    (total, product) => total + product.price,
    0,
  );
  const totalCurrency =
    usedProducts.length > 0 &&
    usedProducts.every(
      (product) => product.currency === usedProducts[0].currency,
    )
      ? usedProducts[0].currency
      : undefined;

  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Sparkles className="size-4" />
          </span>
          <div>
            <p className="text-sm font-semibold">Your redesigned dorm</p>
            <p className="text-[11px] text-muted-foreground">
              Generated with GPT Image 2
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="rounded-full"
          render={
            <a
              href={generatedImageUrl}
              download={`dorm-room-design.${downloadExtension}`}
            />
          }
        >
          <Download />
          Download
        </Button>
      </div>

      <div
        className={
          originalImageUrl ? 'grid bg-muted/25 md:grid-cols-2' : 'bg-muted/25'
        }
      >
        {originalImageUrl ? (
          <figure className="border-b md:border-b-0 md:border-r">
            <figcaption className="px-3 py-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              Before
            </figcaption>
            <img
              src={originalImageUrl}
              alt="Original uploaded dorm bedroom"
              className="aspect-[3/2] w-full object-cover"
            />
          </figure>
        ) : null}
        <figure>
          <figcaption className="px-3 py-2 text-[10px] font-medium uppercase tracking-wider text-primary">
            Redesigned
          </figcaption>
          <img
            src={generatedImageUrl}
            alt={result.alt}
            className="aspect-[3/2] w-full object-cover"
          />
        </figure>
      </div>

      <div className="p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ImageIcon className="size-4 text-primary" />
            <p className="text-xs font-semibold">
              Products used in this design
            </p>
          </div>
          {totalCurrency ? (
            <p className="text-[11px] font-medium text-muted-foreground">
              Estimated total:{' '}
              <span className="text-foreground">
                {formatPrice(estimatedProductTotal, totalCurrency)}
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
                className="flex w-52 shrink-0 items-center gap-2 rounded-xl border p-2 transition-colors hover:border-primary/35"
              >
                <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt=""
                      className="size-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="size-4 text-muted-foreground" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium">{product.name}</p>
                  <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
                    {product.retailer}
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold">
                    {formatPrice(product.price, product.currency)}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    {availabilityLabel(product.availability)}
                  </p>
                </div>
                <ExternalLink className="size-3 shrink-0 text-muted-foreground" />
              </a>
            ))}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            No retailer image references were available for this render.
          </p>
        )}
        {result.warnings.length > 0 ? (
          <ul className="mt-3 space-y-1 rounded-xl bg-amber-500/10 px-3 py-2 text-[10px] leading-4 text-amber-800 dark:text-amber-200">
            {result.warnings.map((warning, index) => (
              <li key={`${warning}-${index}`}>{warning}</li>
            ))}
          </ul>
        ) : null}
        <p className="mt-3 text-[10px] leading-4 text-muted-foreground">
          Generated imagery is an approximation. Confirm dimensions, price, and
          availability on the retailer page before purchasing.
        </p>
      </div>
    </div>
  );
}

function formatPrice(price: number, currency: string) {
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(price);
  } catch {
    return `${currency} ${price.toFixed(2)}`;
  }
}

function availabilityLabel(availability: Product['availability']) {
  switch (availability) {
    case 'inStock':
      return 'In stock';
    case 'limited':
      return 'Limited availability';
    case 'unavailable':
      return 'Unavailable';
    case 'unknown':
      return 'Check availability';
  }
}
