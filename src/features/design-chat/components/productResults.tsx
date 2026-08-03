import {
  ExternalLink,
  ImageIcon,
  PackageCheck,
  ShoppingBag,
} from 'lucide-react';

import {
  Source,
  Sources,
  SourcesContent,
  SourcesTrigger,
} from '@/components/ai-elements/sources';
import { Badge } from '@/components/ui/badge';
import { type Product } from '@/features/design-chat/schemas/designSchemas';

export function ProductResults({
  products,
  sourceUrls,
  title,
  summary,
  estimatedTotal,
  currency,
}: {
  products: Product[];
  sourceUrls: string[];
  title: string;
  summary: string;
  estimatedTotal?: number;
  currency: string;
}) {
  return (
    <div className="space-y-4 rounded-2xl border bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <ShoppingBag className="size-4 text-primary" />
            <p className="text-sm font-semibold">{title}</p>
          </div>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
            {summary}
          </p>
        </div>
        {estimatedTotal !== undefined ? (
          <div className="rounded-xl bg-primary/10 px-3 py-2 text-right">
            <p className="text-[10px] font-medium uppercase tracking-wide text-primary">
              Estimated total
            </p>
            <p className="text-sm font-semibold">
              {formatPrice(estimatedTotal, currency)}
            </p>
          </div>
        ) : null}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {products.map((product) => (
          <a
            key={product.id}
            href={product.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group overflow-hidden rounded-xl border bg-background transition-colors hover:border-primary/35"
          >
            <div className="flex min-h-28">
              <div className="flex w-28 shrink-0 items-center justify-center overflow-hidden bg-muted">
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="size-full object-cover transition-transform group-hover:scale-[1.03]"
                  />
                ) : (
                  <ImageIcon className="size-6 text-muted-foreground" />
                )}
              </div>
              <div className="min-w-0 flex-1 p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="line-clamp-2 text-xs font-semibold leading-5">
                    {product.name}
                  </p>
                  <ExternalLink className="size-3.5 shrink-0 text-muted-foreground" />
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {product.retailer} · {product.category}
                </p>
                <p className="mt-2 text-sm font-semibold">
                  {formatPrice(product.price, product.currency)}
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  <Badge
                    variant={
                      product.availability === 'inStock'
                        ? 'secondary'
                        : 'outline'
                    }
                    className="h-5 rounded-full px-2 text-[10px]"
                  >
                    <PackageCheck />
                    {availabilityLabel(product.availability)}
                  </Badge>
                </div>
              </div>
            </div>
            <div className="border-t px-3 py-2 text-[11px] leading-5 text-muted-foreground">
              {product.whyItFits}
              {product.dimensions ? (
                <span className="mt-1 block">
                  Dimensions: {product.dimensions}
                </span>
              ) : null}
            </div>
          </a>
        ))}
      </div>

      {sourceUrls.length > 0 ? (
        <Sources className="mb-0">
          <SourcesTrigger count={sourceUrls.length} />
          <SourcesContent className="max-w-full">
            {sourceUrls.map((url) => (
              <Source
                key={url}
                href={url}
                title={readableSourceTitle(url)}
                className="max-w-full text-muted-foreground hover:text-primary"
              />
            ))}
          </SourcesContent>
        </Sources>
      ) : null}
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

function readableSourceTitle(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}
