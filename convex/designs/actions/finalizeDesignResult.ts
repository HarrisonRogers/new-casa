import { z } from 'zod';

import { supportedCountries } from '../../../shared/countries';
import { internal } from '../../_generated/api';
import { type Id } from '../../_generated/dataModel';
import { type ActionCtx, httpAction } from '../../_generated/server';

const maxGeneratedImageBytes = 12 * 1024 * 1024;
const maxOriginalImageBytes = 12 * 1024 * 1024;
const maxRequestBytes = 20 * 1024 * 1024;
const finalizerSecretHeader = 'x-design-finalizer-secret';

const regionSchema = z.enum(supportedCountries);
const imageMediaTypeSchema = z.enum(['image/jpeg', 'image/png', 'image/webp']);
const originalImagePayloadSchema = z
  .object({
    imageBase64: z
      .string()
      .min(1)
      .max(Math.ceil((maxOriginalImageBytes * 4) / 3) + 512)
      .regex(/^[A-Za-z0-9+/]+={0,2}$/),
    imageMediaType: imageMediaTypeSchema,
  })
  .strict();
const finalizerPayloadSchema = z
  .object({
    title: z.string().trim().min(1).max(160),
    concept: z.string().trim().min(1).max(2_000),
    summary: z.string().trim().min(1).max(4_000),
    region: regionSchema,
    styleName: z.string().trim().min(1).max(100).nullable(),
    originalImageId: z.string().min(1).max(128),
    imageBase64: z
      .string()
      .min(1)
      .max(Math.ceil((maxGeneratedImageBytes * 4) / 3) + 512)
      .regex(/^[A-Za-z0-9+/]+={0,2}$/),
    imageMediaType: imageMediaTypeSchema,
    imageAlt: z.string().trim().min(1).max(500),
    warnings: z.array(z.string().trim().min(1).max(1_000)).max(20),
    saveKey: z.string().trim().min(1).max(128),
  })
  .strict();

export const storeOriginalImage = httpAction(async (ctx, request) => {
  const identity = await ctx.auth.getUserIdentity();

  if (!identity) {
    return jsonResponse({ error: 'Authentication is required.' }, 401);
  }

  if (!(await hasValidFinalizerSecret(request))) {
    return jsonResponse(
      { error: 'The image uploader is not authorized.' },
      403,
    );
  }

  const contentLengthError = validateContentLength(request);

  if (contentLengthError) {
    return contentLengthError;
  }

  let untrustedPayload: unknown;

  try {
    untrustedPayload = await request.json();
  } catch {
    return jsonResponse(
      { error: 'The original image payload is invalid.' },
      400,
    );
  }

  const parsedPayload = originalImagePayloadSchema.safeParse(untrustedPayload);

  if (!parsedPayload.success) {
    return jsonResponse(
      { error: 'The original image payload is invalid.' },
      400,
    );
  }

  let imageBytes: Uint8Array;

  try {
    imageBytes = decodeBase64Image(parsedPayload.data.imageBase64);
  } catch {
    return jsonResponse({ error: 'The original image is invalid.' }, 400);
  }

  if (
    imageBytes.byteLength === 0 ||
    imageBytes.byteLength > maxOriginalImageBytes ||
    !matchesImageMediaType(imageBytes, parsedPayload.data.imageMediaType)
  ) {
    return jsonResponse({ error: 'The original image is invalid.' }, 400);
  }

  try {
    const originalImageId = await storeImage(
      ctx,
      imageBytes,
      parsedPayload.data.imageMediaType,
    );

    return jsonResponse({ originalImageId }, 200);
  } catch (error) {
    console.error('Failed to store an original room image', error);
    return jsonResponse(
      { error: 'The original image could not be saved.' },
      500,
    );
  }
});

export const finalize = httpAction(async (ctx, request) => {
  const identity = await ctx.auth.getUserIdentity();

  if (!identity) {
    return jsonResponse({ error: 'Authentication is required.' }, 401);
  }

  if (!(await hasValidFinalizerSecret(request))) {
    return jsonResponse({ error: 'The finalizer is not authorized.' }, 403);
  }

  const contentLengthError = validateContentLength(request);

  if (contentLengthError) {
    return contentLengthError;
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

  let imageStorageId: Id<'_storage'> | undefined;
  const originalImageId = parsedPayload.data.originalImageId as Id<'_storage'>;

  try {
    const payload = parsedPayload.data;
    const originalImage = await ctx.storage.get(originalImageId);

    if (
      !originalImage ||
      originalImage.size === 0 ||
      originalImage.size > maxOriginalImageBytes ||
      !imageMediaTypeSchema.safeParse(originalImage.type).success
    ) {
      return jsonResponse({ error: 'The original image is invalid.' }, 400);
    }

    imageStorageId = await storeImage(ctx, imageBytes, payload.imageMediaType);
    const result = await ctx.runMutation(
      internal.designs.mutations.saveDesignResult.save,
      {
        title: payload.title,
        concept: payload.concept,
        summary: payload.summary,
        region: payload.region,
        styleName: payload.styleName ?? undefined,
        originalImageId,
        finalImageStorageId: imageStorageId,
        finalImageMediaType: payload.imageMediaType,
        imageAlt: payload.imageAlt,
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

    if (result.replacedOriginalImageId) {
      try {
        await ctx.storage.delete(result.replacedOriginalImageId);
      } catch (error) {
        console.error('Failed to remove a superseded original image', error);
      }
    }

    return jsonResponse({ designId: result.designId }, 200);
  } catch (error) {
    for (const storageId of [imageStorageId, originalImageId]) {
      if (!storageId) continue;

      try {
        await ctx.storage.delete(storageId);
      } catch (cleanupError) {
        console.error(
          'Failed to remove an orphaned design image',
          cleanupError,
        );
      }
    }

    console.error('Failed to save a completed room design', error);
    return jsonResponse(
      { error: 'The completed design could not be saved.' },
      500,
    );
  }
});

async function storeImage(
  ctx: ActionCtx,
  bytes: Uint8Array,
  mediaType: z.infer<typeof imageMediaTypeSchema>,
) {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);

  return await ctx.storage.store(new Blob([buffer], { type: mediaType }));
}

function validateContentLength(request: Request) {
  const contentLength = Number(request.headers.get('content-length'));

  if (
    Number.isFinite(contentLength) &&
    (contentLength < 0 || contentLength > maxRequestBytes)
  ) {
    return jsonResponse({ error: 'The image payload is too large.' }, 413);
  }

  return null;
}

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
