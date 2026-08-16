import '@tanstack/react-start/server-only';

import { type Country } from '../../../../shared/countries';
import { boundedText } from '../../../../shared/boundedText';
import { type CompletedDesignResult } from '@/features/design-chat/schemas/designSchemas';

interface SaveCompletedDesignOptions extends CompletedDesignResult {
  authToken: string;
  brief: string;
  originalImageBase64: string;
  originalImageMediaType: 'image/jpeg' | 'image/png' | 'image/webp';
  region: Country;
  saveKey: string;
  styleName: string | null;
}

export async function saveCompletedDesign({
  authToken,
  brief,
  originalImageBase64,
  originalImageMediaType,
  region,
  saveKey,
  styleName,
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

  const originalImageId = await storeOriginalImage({
    authToken,
    convexSiteUrl,
    finalizerSecret,
    imageBase64: originalImageBase64,
    imageMediaType: originalImageMediaType,
  });
  const response = await fetch(new URL('/designs/finalize', convexSiteUrl), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${authToken}`,
      'Content-Type': 'application/json',
      'x-design-finalizer-secret': finalizerSecret,
    },
    body: JSON.stringify({
      title: boundedText(render.title, 160),
      concept: boundedText(brief, 2_000),
      summary: boundedText(render.summary, 4_000),
      region,
      styleName,
      originalImageId,
      imageBase64: render.base64,
      imageMediaType: render.mediaType,
      imageAlt: boundedText(render.alt, 500),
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

interface StoreOriginalImageOptions {
  authToken: string;
  convexSiteUrl: string;
  finalizerSecret: string;
  imageBase64: string;
  imageMediaType: 'image/jpeg' | 'image/png' | 'image/webp';
}

async function storeOriginalImage({
  authToken,
  convexSiteUrl,
  finalizerSecret,
  imageBase64,
  imageMediaType,
}: StoreOriginalImageOptions) {
  const response = await fetch(
    new URL('/designs/original-image', convexSiteUrl),
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${authToken}`,
        'Content-Type': 'application/json',
        'x-design-finalizer-secret': finalizerSecret,
      },
      body: JSON.stringify({ imageBase64, imageMediaType }),
    },
  );

  if (!response.ok) {
    throw new Error(
      `The original image could not be saved (${response.status}).`,
    );
  }

  const result: unknown = await response.json();

  if (
    typeof result !== 'object' ||
    result === null ||
    !('originalImageId' in result) ||
    typeof result.originalImageId !== 'string'
  ) {
    throw new Error(
      'The original image uploader returned an invalid response.',
    );
  }

  return result.originalImageId;
}
