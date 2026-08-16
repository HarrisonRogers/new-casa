import { generateImage, tool, type DataContent } from 'ai';
import { z } from 'zod';

import { designAiConfiguration } from '@/features/design-chat/ai/designAiConfiguration';
import {
  minimumDesignProductReferenceCount,
  requireCompleteProductSet,
} from '@/features/design-chat/budgetUsage';
import {
  designPlanSchema,
  designRequestContextSchema,
  productSchema,
  renderedDesignSchema,
  roomAnalysisSchema,
  type RoomAnalysis,
} from '@/features/design-chat/schemas/designSchemas';

const gptImage2EditOptions = {
  quality: 'medium',
  outputFormat: 'jpeg',
  outputCompression: 88,
} as const;

export const renderRoomDesignTool = tool({
  description:
    'Generate the final redesigned room with GPT Image 2 using the original room and verified catalogue product images as references.',
  inputSchema: z.object({
    analysis: roomAnalysisSchema,
    products: z.array(productSchema).max(8),
    plan: designPlanSchema,
  }),
  outputSchema: renderedDesignSchema,
  contextSchema: designRequestContextSchema,
  execute: async ({ analysis, products, plan }, { context, abortSignal }) => {
    const plannedProductIds = new Set(
      plan.productPlacements.map((placement) => placement.productId),
    );
    const selectedProducts = products.filter(
      (product) =>
        plannedProductIds.has(product.id) &&
        product.availability !== 'unavailable',
    );

    if (selectedProducts.length === 0) {
      throw new Error(
        'The design plan did not contain any verified catalogue products, so a product-grounded room render was not created.',
      );
    }

    requireCompleteProductSet({
      products: selectedProducts,
      budget: context.budget,
      stage: 'Room rendering',
    });

    const productReferenceCandidates = selectedProducts.filter(
      (product) => product.imageUrl !== null,
    );
    const downloadedProductReferences = (
      await Promise.all(
        productReferenceCandidates.map(async (product) => {
          const image = await downloadProductReference(
            product.imageUrl!,
            abortSignal,
          );

          return image ? { product, image } : null;
        }),
      )
    ).filter((reference) => reference !== null);
    const productReferenceLegend = downloadedProductReferences
      .map(
        ({ product }, index) =>
          `Reference image ${index + 2}: ${product.id} — ${product.name} from ${product.retailer}`,
      )
      .join('\n');

    if (
      downloadedProductReferences.length < minimumDesignProductReferenceCount
    ) {
      console.warn(
        `Room render continuing with ${downloadedProductReferences.length} product reference images; ${minimumDesignProductReferenceCount} is the usual target.`,
      );
    }

    const prompt = `Edit reference image 1, which is the user's actual ${formatRoomType(plan.roomType)}.

${plan.renderPrompt}

Product reference legend:
${productReferenceLegend || 'No verified retailer product images were available. Follow the verified product names and dimensions in the plan.'}

Hard requirements:
- Preserve the original camera position, perspective, walls, ceiling, floor, doors, windows, built-ins, and natural lighting direction.
- Keep all elements listed here: ${analysis.itemsToKeep.join(', ') || 'none specified'}.
- Add only products from the verified product catalogue.
- Match the product reference images closely in silhouette, material, colour, and scale.
- Keep the result recognisable and functional as a ${formatRoomType(plan.roomType)}, following room-appropriate practical and safety constraints.
- Do not add luxury furniture, imaginary joinery, structural alterations, extra windows, or an enlarged room.
- Make the result photorealistic, lived-in but tidy, affordable, and realistically achievable.
- Do not add text labels, arrows, price tags, watermarks, or a moodboard layout.

Verified product catalogue:
${selectedProducts
  .map(
    (product) =>
      `${product.id}: ${product.name}, ${product.retailer}, ${product.category}, ${product.dimensions ?? 'dimensions not published'}. Design fit: ${product.whyItFits}`,
  )
  .join('\n')}`;

    const renderWarnings =
      downloadedProductReferences.length < productReferenceCandidates.length
        ? [
            'One or more verified retailer image URLs could not be downloaded. The render used their verified product names, dimensions, and room-plan descriptions instead.',
          ]
        : [];
    const images: DataContent[] = [
      context.roomImageUrl,
      ...downloadedProductReferences.map((reference) => reference.image),
    ];
    const result = await generateImage({
      model: designAiConfiguration.roomRenderingModel,
      prompt: {
        text: prompt,
        images,
      },
      size: '1536x1024',
      providerOptions: {
        openai: gptImage2EditOptions,
      },
      abortSignal,
    });
    return {
      base64: result.image.base64,
      mediaType: result.image.mediaType,
      alt: `Redesigned ${formatRoomType(plan.roomType)} in a ${plan.concept} direction`,
      prompt,
      productIds: selectedProducts.map((product) => product.id),
      warnings: [
        ...renderWarnings,
        ...result.warnings.map((warning) =>
          warning.type === 'unsupported'
            ? `${warning.feature}: ${warning.details ?? 'not supported'}`
            : warning.type,
        ),
      ],
    };
  },
  toModelOutput: ({ output }) => ({
    type: 'text',
    value: JSON.stringify({
      imageGenerated: true,
      mediaType: output.mediaType,
      productIds: output.productIds,
      warnings: output.warnings,
    }),
  }),
});

function formatRoomType(roomType: RoomAnalysis['roomType']) {
  return roomType.replace(/([A-Z])/g, ' $1').toLowerCase();
}

async function downloadProductReference(
  imageUrl: string,
  abortSignal?: AbortSignal,
) {
  let url: URL;

  try {
    url = new URL(imageUrl);
  } catch {
    return null;
  }

  try {
    const timeoutSignal = AbortSignal.timeout(8000);
    const signal = abortSignal
      ? AbortSignal.any([abortSignal, timeoutSignal])
      : timeoutSignal;
    const response = await fetchValidatedImage(url, signal);

    if (!response?.ok) {
      return null;
    }

    const mediaType = response.headers
      .get('content-type')
      ?.split(';')[0]
      ?.toLowerCase();
    const contentLength = response.headers.get('content-length');
    const statedSize =
      contentLength === null ? undefined : Number(contentLength);
    const maxReferenceBytes = 5 * 1024 * 1024;

    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(mediaType ?? '') ||
      (statedSize !== undefined &&
        (!Number.isFinite(statedSize) || statedSize > maxReferenceBytes))
    ) {
      await response.body?.cancel();
      return null;
    }

    const bytes = await readResponseWithLimit(response, maxReferenceBytes);
    return bytes && isSupportedImageBytes(bytes) ? bytes : null;
  } catch (error) {
    if (abortSignal?.aborted) {
      throw error;
    }

    return null;
  }
}

async function fetchValidatedImage(initialUrl: URL, signal: AbortSignal) {
  const { isIP } = await import('node:net');
  const redirectStatuses = new Set([301, 302, 303, 307, 308]);
  const maxRedirects = 3;
  let currentUrl = initialUrl;

  for (
    let redirectCount = 0;
    redirectCount <= maxRedirects;
    redirectCount += 1
  ) {
    if (
      currentUrl.protocol !== 'https:' ||
      isLocalHostname(currentUrl.hostname, isIP)
    ) {
      return null;
    }

    const response = await fetchPublicImage(currentUrl, signal);

    if (!response) {
      return null;
    }

    if (!redirectStatuses.has(response.status)) {
      return response;
    }

    const location = response.headers.get('location');
    await response.body?.cancel();

    if (!location || redirectCount === maxRedirects) {
      return null;
    }

    try {
      currentUrl = new URL(location, currentUrl);
    } catch {
      return null;
    }
  }

  return null;
}

async function fetchPublicImage(url: URL, signal: AbortSignal) {
  const [{ lookup }, { request: httpsRequest }, { isIP }, { Readable }] =
    await Promise.all([
      import('node:dns/promises'),
      import('node:https'),
      import('node:net'),
      import('node:stream'),
    ]);
  const address = await resolvePublicAddress(url.hostname, lookup, isIP);

  if (!address) {
    return null;
  }

  return new Promise<Response>((resolve, reject) => {
    const request = httpsRequest(
      url,
      {
        family: address.family,
        signal,
        lookup: (_hostname, _options, callback) => {
          callback(null, address.address, address.family);
        },
      },
      (incoming) => {
        const headers = new Headers();
        const status = incoming.statusCode ?? 500;

        for (const [name, value] of Object.entries(incoming.headers)) {
          if (Array.isArray(value)) {
            for (const item of value) {
              headers.append(name, item);
            }
          } else if (value !== undefined) {
            headers.set(name, value);
          }
        }

        const bodyStatuses = new Set([204, 205, 304]);
        const body = bodyStatuses.has(status)
          ? null
          : (Readable.toWeb(incoming) as ReadableStream);

        if (!body) {
          incoming.resume();
        }

        resolve(
          new Response(body, {
            status,
            statusText: incoming.statusMessage,
            headers,
          }),
        );
      },
    );

    request.on('error', reject);
    request.end();
  });
}

async function resolvePublicAddress(
  hostname: string,
  lookupAddress: (
    hostname: string,
    options: { all: true; verbatim: true },
  ) => Promise<Array<{ address: string; family: number }>>,
  detectIpVersion: (input: string) => number,
) {
  const normalized = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  const ipVersion = detectIpVersion(normalized);

  if (ipVersion !== 0) {
    return isLocalHostname(normalized, detectIpVersion)
      ? null
      : { address: normalized, family: ipVersion };
  }

  let addresses: Array<{ address: string; family: number }>;

  try {
    addresses = await lookupAddress(normalized, {
      all: true,
      verbatim: true,
    });
  } catch {
    return null;
  }

  if (
    !Array.isArray(addresses) ||
    addresses.length === 0 ||
    addresses.some((address) =>
      isLocalHostname(address.address, detectIpVersion),
    )
  ) {
    return null;
  }

  return addresses[0];
}

async function readResponseWithLimit(response: Response, maxBytes: number) {
  if (!response.body) {
    return null;
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    let readResult = await reader.read();

    while (!readResult.done) {
      totalBytes += readResult.value.byteLength;

      if (totalBytes > maxBytes) {
        await reader.cancel();
        return null;
      }

      chunks.push(readResult.value);
      readResult = await reader.read();
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;

  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return bytes;
}

function isSupportedImageBytes(bytes: Uint8Array) {
  const isJpeg =
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff;
  const isPng =
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47;
  const isWebp =
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' &&
    String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP';

  return isJpeg || isPng || isWebp;
}

function isLocalHostname(
  hostname: string,
  detectIpVersion: (input: string) => number,
) {
  const normalized = hostname.toLowerCase().replace(/^\[|\]$/g, '');

  if (
    normalized === 'localhost' ||
    normalized.endsWith('.localhost') ||
    normalized.endsWith('.local')
  ) {
    return true;
  }

  const ipVersion = detectIpVersion(normalized);

  if (ipVersion === 4) {
    const [first, second] = normalized
      .split('.')
      .map((segment) => Number(segment));

    return (
      first === 0 ||
      first === 10 ||
      first === 127 ||
      (first === 100 && second >= 64 && second <= 127) ||
      (first === 169 && second === 254) ||
      (first === 172 && second >= 16 && second <= 31) ||
      (first === 192 && second === 168) ||
      first >= 224
    );
  }

  if (ipVersion === 6) {
    return (
      normalized === '::' ||
      normalized === '::1' ||
      normalized.startsWith('::ffff:') ||
      /^f[cd][0-9a-f]{2}:/.test(normalized) ||
      /^fe[89ab][0-9a-f]:/.test(normalized)
    );
  }

  return false;
}
