import '@tanstack/react-start/server-only';

import { type Country } from '../../../../shared/countries';
import { boundedText } from '../../../../shared/boundedText';
import { minimumDesignProductCount } from '@/features/design-chat/budgetUsage';
import { type CompletedDesignResult } from '@/features/design-chat/schemas/designSchemas';

interface SaveCompletedDesignOptions extends CompletedDesignResult {
  authToken: string;
  region: Country;
  saveKey: string;
  styleName: string | null;
}

export async function saveCompletedDesign({
  authToken,
  region,
  saveKey,
  styleName,
  products,
  plan,
  render,
}: SaveCompletedDesignOptions) {
  const convexSiteUrl = process.env.VITE_CONVEX_SITE_URL;
  const finalizerSecret = process.env.DESIGN_FINALIZER_SECRET;

  if (!convexSiteUrl) {
    throw new Error('VITE_CONVEX_SITE_URL is missing from the environment.');
  }

  if (!finalizerSecret || finalizerSecret.length < 32) {
    throw new Error(
      'DESIGN_FINALIZER_SECRET must be configured with at least 32 characters.',
    );
  }

  const productByTemporaryId = new Map(
    products.map((product) => [product.id, product] as const),
  );
  const placementByTemporaryId = new Map(
    plan.productPlacements.map(
      (placement) => [placement.productId, placement] as const,
    ),
  );
  const usedProductIds = new Set(render.productIds);
  const verifiedAt = Date.now();

  if (
    usedProductIds.size !== render.productIds.length ||
    usedProductIds.size < minimumDesignProductCount ||
    usedProductIds.size > 8
  ) {
    throw new Error(
      `The completed render did not contain ${minimumDesignProductCount}–8 unique verified products.`,
    );
  }

  const usedProducts = render.productIds.map((temporaryId) => {
    const product = productByTemporaryId.get(temporaryId);
    const placement = placementByTemporaryId.get(temporaryId);

    if (!product || !placement || product.availability === 'unavailable') {
      throw new Error(
        'The completed render referenced an invalid product or placement.',
      );
    }

    return {
      temporaryId,
      category: boundedText(product.category, 200),
      name: boundedText(product.name, 500),
      retailer: boundedText(product.retailer, 200),
      price: product.price,
      currency: product.currency,
      canonicalUrl: product.url,
      imageUrl: product.imageUrl,
      dimensions: product.dimensions
        ? boundedText(product.dimensions, 500)
        : null,
      availability: product.availability,
      lastVerifiedAt: verifiedAt,
      placement: boundedText(placement.placement, 1_000),
      purpose: boundedText(placement.purpose, 1_000),
      whyItFits: boundedText(product.whyItFits, 2_000),
    };
  });
  const designSummary = `${plan.concept.trim()} design using ${usedProducts.length} verified catalogue ${usedProducts.length === 1 ? 'product' : 'products'}.`;
  const response = await fetch(new URL('/designs/finalize', convexSiteUrl), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${authToken}`,
      'Content-Type': 'application/json',
      'x-design-finalizer-secret': finalizerSecret,
    },
    body: JSON.stringify({
      title: boundedText(
        styleName
          ? `${styleName} ${formatRoomType(plan.roomType)}`
          : plan.concept,
        160,
      ),
      concept: boundedText(plan.concept, 2_000),
      summary: boundedText(designSummary, 4_000),
      region,
      styleName,
      imageBase64: render.base64,
      imageMediaType: render.mediaType,
      imageAlt: boundedText(render.alt, 500),
      products: usedProducts,
      warnings: render.warnings
        .slice(0, 20)
        .map((warning) => boundedText(warning, 1_000)),
      saveKey,
    }),
  });

  if (!response.ok) {
    throw new Error(
      `The completed design could not be saved (${response.status}).`,
    );
  }

  const result: unknown = await response.json();

  if (
    typeof result !== 'object' ||
    result === null ||
    !('designId' in result) ||
    typeof result.designId !== 'string'
  ) {
    throw new Error('The design finalizer returned an invalid response.');
  }

  return result.designId;
}

function formatRoomType(roomType: CompletedDesignResult['plan']['roomType']) {
  return roomType.replace(/([A-Z])/g, ' $1').toLowerCase();
}
