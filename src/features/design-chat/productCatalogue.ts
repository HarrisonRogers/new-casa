import { type Product } from '@/features/design-chat/schemas/designSchemas';

interface CatalogueSelectionOptions {
  products: Product[];
  sourceUrls: string[];
  budget: number;
  currency: string;
  maxProducts: number;
  candidates?: Product[];
  enforceBudget?: boolean;
  minimumProducts?: number;
  minimumCategories?: number;
}

interface EligibleProduct {
  product: Product;
  canonicalUrl: string;
  evidenceUrl: string;
  imageUrl: string | null;
}

export function createVerifiedProductCatalogue({
  products,
  sourceUrls,
  budget,
  currency,
  maxProducts,
  candidates,
  enforceBudget = true,
  minimumProducts = 0,
  minimumCategories = 0,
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
  const eligibleProducts: EligibleProduct[] = [];
  const eligibleIds = new Set<string>();
  const eligibleUrls = new Set<string>();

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
      eligibleIds.has(productId) ||
      eligibleUrls.has(canonicalUrl) ||
      product.availability === 'unavailable' ||
      product.currency !== currency
    ) {
      continue;
    }

    // Product image URLs usually point to retailer CDNs and are not emitted as
    // separate search citations. Keep valid HTTPS candidates here; the render
    // pipeline downloads and validates the actual image bytes before use.
    const imageUrl = product.imageUrl ? cleanHttpsUrl(product.imageUrl) : null;

    eligibleProducts.push({
      product: {
        ...product,
        id: productId,
        url: evidenceUrl,
        imageUrl,
        lastChecked: new Date().toISOString().slice(0, 10),
      },
      canonicalUrl,
      evidenceUrl,
      imageUrl,
    });
    eligibleIds.add(productId);
    eligibleUrls.add(canonicalUrl);
  }

  const selectedEntries = enforceBudget
    ? selectBestProductCombination({
        products: eligibleProducts,
        budget,
        maxProducts,
        minimumProducts,
        minimumCategories,
      })
    : eligibleProducts.slice(0, maxProducts);
  const selectedSourceUrls = new Set<string>();
  let estimatedTotal = 0;

  for (const { product, evidenceUrl, imageUrl } of selectedEntries) {
    selectedSourceUrls.add(evidenceUrl);

    if (imageUrl) {
      selectedSourceUrls.add(imageUrl);
    }

    estimatedTotal += product.price;
  }

  return {
    products: selectedEntries.map((entry) => entry.product),
    estimatedTotal: Number(estimatedTotal.toFixed(2)),
    sourceUrls: [...selectedSourceUrls],
  };
}

function selectBestProductCombination({
  products,
  budget,
  maxProducts,
  minimumProducts,
  minimumCategories,
}: {
  products: EligibleProduct[];
  budget: number;
  maxProducts: number;
  minimumProducts: number;
  minimumCategories: number;
}) {
  let best: EligibleProduct[] = [];
  let bestTotal = 0;
  let bestMeetsMinimums = false;

  for (let mask = 1; mask < 1 << products.length; mask += 1) {
    const combination = products.filter((_, index) => mask & (1 << index));

    if (combination.length > maxProducts) continue;

    const total = combination.reduce(
      (sum, entry) => sum + entry.product.price,
      0,
    );

    if (total > budget) continue;

    const categoryCount = new Set(
      combination.map((entry) => entry.product.category.trim().toLowerCase()),
    ).size;
    const meetsMinimums =
      combination.length >= minimumProducts &&
      categoryCount >= minimumCategories;

    if (
      (meetsMinimums && !bestMeetsMinimums) ||
      (meetsMinimums === bestMeetsMinimums && total > bestTotal) ||
      (!bestMeetsMinimums &&
        !meetsMinimums &&
        total === bestTotal &&
        combination.length > best.length)
    ) {
      best = combination;
      bestTotal = total;
      bestMeetsMinimums = meetsMinimums;
    }
  }

  return best;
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
