import type { ActionCtx } from '../_generated/server';
import type { SupportedImageMediaType } from './imageFile';
import { stripImageMetadata } from './stripImageMetadata';

export async function storeImage(
  ctx: ActionCtx,
  bytes: Uint8Array,
  mediaType: SupportedImageMediaType,
) {
  const sanitized = stripImageMetadata(bytes, mediaType);
  return ctx.storage.store(new Blob([sanitized], { type: mediaType }));
}
