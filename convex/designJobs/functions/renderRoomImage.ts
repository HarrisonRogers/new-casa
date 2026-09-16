import { generateImage } from 'ai';
import {
  matchesImageMediaType,
  requireSupportedImageMediaType,
} from '../../lib/imageFile';
import { getRoomRenderingModel } from './designAiConfiguration';

/** Shared rendering settings and byte checks for both new designs and edits. */
export async function renderRoomImage(text: string, images: Uint8Array[]) {
  const result = await generateImage({
    model: getRoomRenderingModel(),
    prompt: { text, images },
    size: '1536x1024',
    providerOptions: {
      blackForestLabs: { outputFormat: 'jpeg', promptUpsampling: false },
      openai: {
        quality: 'medium',
        outputFormat: 'jpeg',
        outputCompression: 88,
      },
    },
    abortSignal: AbortSignal.timeout(240_000),
    maxRetries: 0,
  });
  const mediaType = requireSupportedImageMediaType(result.image.mediaType);
  const bytes = result.image.uint8Array;
  if (
    !bytes.byteLength ||
    bytes.byteLength > 12 * 1024 * 1024 ||
    !matchesImageMediaType(bytes, mediaType)
  ) {
    throw new Error('The generated space image was invalid');
  }
  return { bytes, mediaType };
}
