import { z } from 'zod';

import { roomPhotoSchema } from '@/features/designFlow/designFlowSchema';

export const sketchRenderSchema = z.object({
  photo: roomPhotoSchema
    .extend({
      size: z
        .number()
        .int()
        .positive()
        .max(12 * 1024 * 1024),
    })
    .nullable()
    .transform((value, context) => {
      if (!value) {
        context.addIssue({
          code: 'custom',
          message: 'Upload a room sketch or floor plan.',
        });
        return z.NEVER;
      }
      return value;
    }),
  viewpoint: z.enum(['birdsEye', 'interior']),
});

export const sketchRenderDefaultValues: z.input<typeof sketchRenderSchema> = {
  photo: null,
  viewpoint: 'birdsEye',
};

export type SketchViewpoint = z.infer<typeof sketchRenderSchema>['viewpoint'];
