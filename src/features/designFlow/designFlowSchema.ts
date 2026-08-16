import { z } from 'zod';

const roomPhotoSchema = z.object({
  id: z.string().min(1),
  filename: z.string().min(1),
  mediaType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  type: z.literal('file'),
  url: z.string().startsWith('data:image/'),
});

export const designFlowSchema = z.object({
  photo: z.union([roomPhotoSchema, z.null()]).transform((value, context) => {
    if (value === null) {
      context.addIssue({
        code: 'custom',
        message: 'Upload a clear room photo.',
      });
      return z.NEVER;
    }

    return value;
  }),
  brief: z
    .string()
    .trim()
    .min(1, 'Describe how you want the room to feel.')
    .max(4_000, 'Keep your design brief under 4,000 characters.'),
  styleName: z.string().trim().min(1).max(100).optional(),
});

export const designFlowDefaultValues: z.input<typeof designFlowSchema> = {
  photo: null,
  brief: '',
  styleName: undefined,
};

export type RoomPhoto = z.infer<typeof roomPhotoSchema>;
