import { z } from 'zod';
import { designCategorySchema } from '../../../shared/designCategory';
import { maximumOriginalImageBytes } from '../../../shared/designJobRequest';
import {
  customStyleSchema,
  maximumInspirationImageBytes,
} from '../../../shared/customStyle';
import { matchesImageMediaType } from '../../../convex/lib/imageFile';
import { createImageThumbnail } from '@/lib/imageThumbnail';

const sessionImageSchema = z.object({
  category: designCategorySchema.optional(),
  saveKey: z.string().uuid(),
  completedStyle: customStyleSchema.optional(),
  image: z
    .string()
    .startsWith('data:image/jpeg;base64,')
    .max(maximumInspirationImageBytes * 1.4),
});
export type SessionImage = z.infer<typeof sessionImageSchema>;
const storageError =
  'Browser session storage is unavailable or full. Free some space or allow session storage, then choose the image again.';

function key(userId: string, styleId: string) {
  return `newcasa:inspiration:${userId}:${styleId}`;
}

function removeSavedSessionImages(userId: string) {
  const prefix = key(userId, '');
  const draftKey = key(userId, 'draft');
  // Older versions retained a preview per saved style. Reclaim that space
  // without removing the pending draft or another account's session data.
  for (let index = sessionStorage.length - 1; index >= 0; index--) {
    const storageKey = sessionStorage.key(index);
    if (storageKey?.startsWith(prefix) && storageKey !== draftKey) {
      sessionStorage.removeItem(storageKey);
    }
  }
}

export function readSessionImage(
  userId: string,
  styleId: string,
): SessionImage | null {
  try {
    const value = sessionStorage.getItem(key(userId, styleId));
    if (!value) return null;
    const result = sessionImageSchema.safeParse(JSON.parse(value));
    if (!result.success) throw new Error('Invalid session image');
    return result.data;
  } catch {
    throw new Error(storageError);
  }
}
export function writeSessionImage(
  userId: string,
  styleId: string,
  image: SessionImage,
) {
  try {
    const value = JSON.stringify(sessionImageSchema.parse(image));
    if (styleId === 'draft') removeSavedSessionImages(userId);
    sessionStorage.setItem(key(userId, styleId), value);
  } catch {
    throw new Error(storageError);
  }
}
export function removeSessionImage(userId: string, styleId: string) {
  try {
    sessionStorage.removeItem(key(userId, styleId));
  } catch {
    throw new Error(
      'Could not remove the session image. Allow session storage and try again.',
    );
  }
}
export async function prepareInspirationImage(file: File) {
  const mediaType = z
    .enum(['image/jpeg', 'image/png', 'image/webp'])
    .safeParse(file.type);
  if (!mediaType.success)
    throw new Error('Choose one JPEG, PNG or WebP image.');
  if (!file.size || file.size > maximumOriginalImageBytes)
    throw new Error('Choose an image under 12 MB.');
  if (
    !matchesImageMediaType(
      new Uint8Array(await file.slice(0, 12).arrayBuffer()),
      mediaType.data,
    )
  ) {
    throw new Error(
      'This file does not match its image format. Choose another image.',
    );
  }
  const url = URL.createObjectURL(file);
  try {
    for (const dimension of [1024, 768, 512]) {
      const image = await createImageThumbnail(url, dimension, 0.8);
      const byteLength = Math.floor(
        ((image.length - 'data:image/jpeg;base64,'.length) * 3) / 4,
      );
      if (byteLength <= maximumInspirationImageBytes) return image;
    }
    throw new Error(
      'This image could not be reduced enough. Choose a smaller image.',
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}
