import { z } from 'zod';

const resourceId = z
  .string()
  .min(1)
  .max(128)
  .regex(/^[a-zA-Z0-9_-]+$/);

export const privateMediaRequestSchema = z.discriminatedUnion('resource', [
  z.object({
    resource: z.literal('designs'),
    resourceId,
    variant: z.enum(['original', 'generated']),
  }),
  z.object({
    resource: z.literal('jobs'),
    resourceId,
    variant: z.literal('original'),
  }),
  z.object({
    resource: z.literal('flythroughs'),
    resourceId,
    variant: z.literal('video'),
  }),
]);

export type PrivateMediaRequest = z.infer<typeof privateMediaRequestSchema>;

/** These URLs identify resources, never grant access by themselves. */
export function privateMediaUrl(media: PrivateMediaRequest) {
  return `/api/media/${media.resource}/${encodeURIComponent(media.resourceId)}/${media.variant}`;
}

export const privateMediaLocationSchema = z.object({
  url: z.url(),
  contentType: z.enum([
    'image/jpeg',
    'image/png',
    'image/webp',
    'video/mp4',
    'video/webm',
    'video/quicktime',
  ]),
  size: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
});

export type PrivateMediaLocation = z.infer<typeof privateMediaLocationSchema>;
