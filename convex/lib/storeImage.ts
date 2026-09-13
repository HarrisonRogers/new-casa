import type { ActionCtx } from '../_generated/server';
import type { SupportedImageMediaType } from './imageFile';

export async function storeImage(
  ctx: ActionCtx,
  bytes: Uint8Array,
  mediaType: SupportedImageMediaType,
) {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  return ctx.storage.store(new Blob([buffer], { type: mediaType }));
}
