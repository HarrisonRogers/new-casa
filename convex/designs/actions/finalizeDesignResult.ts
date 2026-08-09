import { z } from 'zod';

import { supportedCountries } from '../../../shared/countries';
import { internal } from '../../_generated/api';
import { httpAction } from '../../_generated/server';

const maxGeneratedImageBytes = 12 * 1024 * 1024;
const maxRequestBytes = 20 * 1024 * 1024;
const finalizerSecretHeader = 'x-design-finalizer-secret';

const regionSchema = z.enum(supportedCountries);
const currencySchema = z.enum(['NZD', 'USD', 'GBP', 'EUR']);
const availabilitySchema = z.enum([
  'inStock',
  'limited',
  'unknown',
  'unavailable',
]);
const imageMediaTypeSchema = z.enum(['image/jpeg', 'image/png', 'image/webp']);
const httpsUrlSchema = z
  .url()
  .max(4_000)
  .refine((value) => {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  });
const designProductSchema = z
  .object({
    temporaryId: z.string().trim().min(1).max(200),
    category: z.string().trim().min(1).max(200),
    name: z.string().trim().min(1).max(500),
    retailer: z.string().trim().min(1).max(200),
    price: z.number().finite().nonnegative(),
    currency: currencySchema,
    canonicalUrl: httpsUrlSchema,
    imageUrl: httpsUrlSchema.nullable(),
    dimensions: z.string().trim().min(1).max(500).nullable(),
    availability: availabilitySchema.exclude(['unavailable']),
    lastVerifiedAt: z.number().finite().positive(),
    placement: z.string().trim().min(1).max(1_000),
    purpose: z.string().trim().min(1).max(1_000),
    whyItFits: z.string().trim().min(1).max(2_000),
  })
  .strict();
const finalizerPayloadSchema = z
  .object({
    title: z.string().trim().min(1).max(160),
    concept: z.string().trim().min(1).max(2_000),
    summary: z.string().trim().min(1).max(4_000),
    region: regionSchema,
    styleName: z.string().trim().min(1).max(100).nullable(),
    imageBase64: z
      .string()
      .min(1)
      .max(Math.ceil((maxGeneratedImageBytes * 4) / 3) + 512)
      .regex(/^[A-Za-z0-9+/]+={0,2}$/),
    imageMediaType: imageMediaTypeSchema,
    imageAlt: z.string().trim().min(1).max(500),
    products: z.array(designProductSchema).min(1).max(8),
    warnings: z.array(z.string().trim().min(1).max(1_000)).max(20),
    saveKey: z.string().trim().min(1).max(128),
  })
  .strict();

export const finalize = httpAction(async (ctx, request) => {
  const identity = await ctx.auth.getUserIdentity();

  if (!identity) {
    return jsonResponse({ error: 'Authentication is required.' }, 401);
  }

  if (!(await hasValidFinalizerSecret(request))) {
    return jsonResponse({ error: 'The finalizer is not authorized.' }, 403);
  }

  const contentLength = Number(request.headers.get('content-length'));

  if (
    Number.isFinite(contentLength) &&
    (contentLength < 0 || contentLength > maxRequestBytes)
  ) {
    return jsonResponse({ error: 'The finalizer payload is too large.' }, 413);
  }

  let untrustedPayload: unknown;

  try {
    untrustedPayload = await request.json();
  } catch {
    return jsonResponse({ error: 'The finalizer payload is invalid.' }, 400);
  }

  const parsedPayload = finalizerPayloadSchema.safeParse(untrustedPayload);

  if (!parsedPayload.success) {
    return jsonResponse({ error: 'The finalizer payload is invalid.' }, 400);
  }

  let imageBytes: Uint8Array;

  try {
    imageBytes = decodeBase64Image(parsedPayload.data.imageBase64);
  } catch {
    return jsonResponse({ error: 'The generated image is invalid.' }, 400);
  }

  if (
    imageBytes.byteLength === 0 ||
    imageBytes.byteLength > maxGeneratedImageBytes ||
    !matchesImageMediaType(imageBytes, parsedPayload.data.imageMediaType)
  ) {
    return jsonResponse({ error: 'The generated image is invalid.' }, 400);
  }

  const imageBuffer = new ArrayBuffer(imageBytes.byteLength);
  new Uint8Array(imageBuffer).set(imageBytes);
  const imageStorageId = await ctx.storage.store(
    new Blob([imageBuffer], { type: parsedPayload.data.imageMediaType }),
  );

  try {
    const payload = parsedPayload.data;
    const result = await ctx.runMutation(
      internal.designs.mutations.saveDesignResult.save,
      {
        title: payload.title,
        concept: payload.concept,
        summary: payload.summary,
        region: payload.region,
        styleName: payload.styleName ?? undefined,
        finalImageStorageId: imageStorageId,
        finalImageMediaType: payload.imageMediaType,
        imageAlt: payload.imageAlt,
        products: payload.products.map((product) => ({
          ...product,
          imageUrl: product.imageUrl ?? undefined,
          dimensions: product.dimensions ?? undefined,
        })),
        warnings: payload.warnings,
        saveKey: payload.saveKey,
      },
    );

    if (result.replacedImageStorageId) {
      try {
        await ctx.storage.delete(result.replacedImageStorageId);
      } catch (error) {
        console.error('Failed to remove a superseded design image', error);
      }
    }

    return jsonResponse({ designId: result.designId }, 200);
  } catch (error) {
    try {
      await ctx.storage.delete(imageStorageId);
    } catch (cleanupError) {
      console.error('Failed to remove an orphaned design image', cleanupError);
    }

    console.error('Failed to save a completed room design', error);
    return jsonResponse(
      { error: 'The completed design could not be saved.' },
      500,
    );
  }
});

async function hasValidFinalizerSecret(request: Request) {
  const expectedSecret = process.env.DESIGN_FINALIZER_SECRET;
  const providedSecret = request.headers.get(finalizerSecretHeader);

  if (
    !expectedSecret ||
    expectedSecret.length < 32 ||
    !providedSecret ||
    providedSecret.length < 32
  ) {
    return false;
  }

  const [expectedHash, providedHash] = await Promise.all([
    hashSecret(expectedSecret),
    hashSecret(providedSecret),
  ]);
  let difference = 0;

  for (let index = 0; index < expectedHash.length; index += 1) {
    difference |= expectedHash[index] ^ providedHash[index];
  }

  return difference === 0;
}

async function hashSecret(value: string) {
  return new Uint8Array(
    await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)),
  );
}

function decodeBase64Image(base64: string) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

function matchesImageMediaType(
  bytes: Uint8Array,
  mediaType: z.infer<typeof imageMediaTypeSchema>,
) {
  if (mediaType === 'image/jpeg') {
    return (
      bytes.length >= 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff
    );
  }

  if (mediaType === 'image/png') {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  return (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' &&
    String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP'
  );
}

function jsonResponse(body: object, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
}
