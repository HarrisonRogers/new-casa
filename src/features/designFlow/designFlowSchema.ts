import { z } from 'zod';

import {
  maximumAverageRoomBudget,
  minimumAverageRoomBudget,
} from '@/features/onboarding/onboardingOptions';

const roomPhotoSchema = z.object({
  id: z.string().min(1),
  filename: z.string().min(1),
  mediaType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  size: z.number().int().positive(),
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
  budget: z
    .union([z.number(), z.null()])
    .transform((value, context) => {
      if (value === null) {
        context.addIssue({
          code: 'custom',
          message: 'Enter your room budget.',
        });
        return z.NEVER;
      }

      return value;
    })
    .pipe(
      z.number().min(minimumAverageRoomBudget).max(maximumAverageRoomBudget),
    ),
});

export const designFlowDefaultValues: z.input<typeof designFlowSchema> = {
  photo: null,
  brief: '',
  styleName: undefined,
  budget: 1200,
};

export const designUploadResponseSchema = z.object({
  storageId: z.string().min(1),
});

export type RoomPhoto = z.infer<typeof roomPhotoSchema>;
