const trackingQueryParameters = new Set(['fbclid', 'gclid', 'msclkid']);

const productIdQueryParameters = [
  'sku',
  'pid',
  'productid',
  'product_id',
  'itemid',
  'item_id',
  'variant',
] as const;

export interface NormalizedProductIdentity {
  canonicalUrl: string;
  identityKey: string;
  retailerProductId?: string;
}

export function normalizeProductIdentity(
  retailer: string,
  listingUrl: string,
): NormalizedProductIdentity {
  const canonicalUrl = canonicalizeListingUrl(listingUrl);
  const normalizedRetailer = retailer.trim().toLocaleLowerCase('en-US');

  if (!normalizedRetailer) {
    throw new Error('A product retailer is required');
  }

  const retailerProductId = extractRetailerProductId(canonicalUrl);
  const identityValue = retailerProductId
    ? `sku:${retailerProductId.toLocaleLowerCase('en-US')}`
    : `url:${canonicalUrl}`;

  return {
    canonicalUrl,
    identityKey: `retailer:${encodeURIComponent(normalizedRetailer)}|${identityValue}`,
    retailerProductId,
  };
}

export function canonicalizeListingUrl(listingUrl: string) {
  let url: URL;

  try {
    url = new URL(listingUrl);
  } catch {
    throw new Error('A product listing URL is invalid');
  }

  if (
    url.protocol !== 'https:' ||
    url.username ||
    url.password ||
    !url.hostname
  ) {
    throw new Error('Product listings must use public HTTPS URLs');
  }

  url.hash = '';

  for (const key of [...url.searchParams.keys()]) {
    const normalizedKey = key.toLocaleLowerCase('en-US');

    if (
      normalizedKey.startsWith('utm_') ||
      trackingQueryParameters.has(normalizedKey)
    ) {
      url.searchParams.delete(key);
    }
  }

  url.searchParams.sort();
  url.pathname =
    url.pathname.length > 1 ? url.pathname.replace(/\/+$/, '') : url.pathname;

  return url.toString();
}

function extractRetailerProductId(canonicalUrl: string) {
  const url = new URL(canonicalUrl);

  for (const key of productIdQueryParameters) {
    const matchingKey = [...url.searchParams.keys()].find(
      (candidate) => candidate.toLocaleLowerCase('en-US') === key,
    );
    const value = matchingKey
      ? url.searchParams.get(matchingKey)?.trim()
      : null;

    if (value && isSafeProductId(value)) {
      return value;
    }
  }

  const hostname = url.hostname
    .replace(/^www\./, '')
    .toLocaleLowerCase('en-US');
  const pathname = url.pathname;
  const retailerPatterns: Array<[boolean, RegExp]> = [
    [
      hostname.startsWith('amazon.'),
      /\/(?:dp|gp\/product)\/([A-Z0-9]{10})(?:[/?]|$)/i,
    ],
    [hostname.includes('ikea.'), /-([a-z]?[0-9]{8})(?:[/?]|$)/i],
    [hostname.endsWith('target.com'), /\/-\/A-([0-9]+)(?:[/?]|$)/i],
    [hostname.endsWith('walmart.com'), /\/ip\/(?:[^/]+\/)?([0-9]+)(?:[/?]|$)/i],
    [hostname.includes('bunnings.'), /-p([0-9]+)(?:[/?]|$)/i],
    [hostname.startsWith('wayfair.'), /-([a-z0-9]+)\.html(?:[/?]|$)/i],
  ];

  for (const [matchesRetailer, pattern] of retailerPatterns) {
    if (!matchesRetailer) continue;

    const match = pathname.match(pattern);

    if (match?.[1] && isSafeProductId(match[1])) {
      return match[1];
    }
  }

  return undefined;
}

function isSafeProductId(value: string) {
  return /^[a-z0-9][a-z0-9._-]{2,127}$/i.test(value);
}
