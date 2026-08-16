import { type Product } from '@/features/design-chat/schemas/designSchemas';

interface CatalogueSelectionOptions {
  products: Product[];
  sourceUrls: string[];
  budget: number;
  currency: string;
  maxProducts: number;
  candidates?: Product[];
}

export function createVerifiedProductCatalogue({
  products,
  sourceUrls,
  budget,
  currency,
  maxProducts,
  candidates,
}: CatalogueSelectionOptions) {
  const evidenceByListingUrl = new Map<string, string>();

  for (const sourceUrl of sourceUrls) {
    const canonicalUrl = canonicalListingUrl(sourceUrl);
    const cleanUrl = cleanHttpsUrl(sourceUrl);

    if (canonicalUrl && cleanUrl && !evidenceByListingUrl.has(canonicalUrl)) {
      evidenceByListingUrl.set(canonicalUrl, cleanUrl);
    }
  }

  const candidatesByListingUrl = candidates
    ? new Map(
        candidates.flatMap((candidate) => {
          const canonicalUrl = canonicalListingUrl(candidate.url);
          return canonicalUrl ? [[canonicalUrl, candidate] as const] : [];
        }),
      )
    : undefined;
  const selectedProducts: Product[] = [];
  const selectedIds = new Set<string>();
  const selectedUrls = new Set<string>();
  const selectedSourceUrls = new Set<string>();
  let estimatedTotal = 0;

  for (const product of products) {
    const canonicalUrl = canonicalListingUrl(product.url);
    const evidenceUrl = canonicalUrl
      ? evidenceByListingUrl.get(canonicalUrl)
      : undefined;
    const candidate = canonicalUrl
      ? candidatesByListingUrl?.get(canonicalUrl)
      : undefined;
    const productId = candidate?.id ?? product.id.trim();

    if (
      !canonicalUrl ||
      !evidenceUrl ||
      (candidatesByListingUrl && !candidate) ||
      !productId ||
      selectedIds.has(productId) ||
      selectedUrls.has(canonicalUrl) ||
      product.availability === 'unavailable' ||
      product.currency !== currency ||
      estimatedTotal + product.price > budget ||
      selectedProducts.length >= maxProducts
    ) {
      continue;
    }

    // Product image URLs usually point to retailer CDNs and are not emitted as
    // separate search citations. Keep valid HTTPS candidates here; the render
    // pipeline downloads and validates the actual image bytes before use.
    const imageUrl = product.imageUrl ? cleanHttpsUrl(product.imageUrl) : null;

    selectedProducts.push({
      ...product,
      id: productId,
      url: evidenceUrl,
      imageUrl,
      lastChecked: new Date().toISOString().slice(0, 10),
    });
    selectedIds.add(productId);
    selectedUrls.add(canonicalUrl);
    selectedSourceUrls.add(evidenceUrl);

    if (imageUrl) {
      selectedSourceUrls.add(imageUrl);
    }

    estimatedTotal += product.price;
  }

  return {
    products: selectedProducts,
    estimatedTotal: Number(estimatedTotal.toFixed(2)),
    sourceUrls: [...selectedSourceUrls],
  };
}

function canonicalListingUrl(value: string) {
  const url = parseHttpsUrl(value);

  if (!url) {
    return null;
  }

  const pathname =
    url.pathname.length > 1 ? url.pathname.replace(/\/+$/, '') : url.pathname;

  return `${url.origin}${pathname}`;
}

function cleanHttpsUrl(value: string) {
  const url = parseHttpsUrl(value);

  if (!url) {
    return null;
  }

  url.hash = '';

  for (const key of [...url.searchParams.keys()]) {
    if (
      key.toLowerCase().startsWith('utm_') ||
      ['fbclid', 'gclid', 'msclkid'].includes(key.toLowerCase())
    ) {
      url.searchParams.delete(key);
    }
  }

  url.searchParams.sort();
  return url.toString();
}

function parseHttpsUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
}
