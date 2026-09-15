import { z } from 'zod';
import { changeFlexibilitySchema } from '../../../shared/changeFlexibility';
import { styleSelectionSchema } from '@/features/customStyles/stylePresentation';
import type { StyleSelection } from '@/features/customStyles/stylePresentation';
import { designCategorySchema } from '../../../shared/designCategory';
import type { Id } from '../../../convex/_generated/dataModel';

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
  category: designCategorySchema,
  changeFlexibility: changeFlexibilitySchema,
  photo: z.union([roomPhotoSchema, z.null()]).transform((value, context) => {
    if (value === null) {
      context.addIssue({
        code: 'custom',
        message: 'Upload a clear space photo.',
      });
      return z.NEVER;
    }

    return value;
  }),
  brief: z
    .string()
    .trim()
    .min(1, 'Describe how you want the space to feel.')
    .max(4_000, 'Keep your design brief under 4,000 characters.'),
  customStyleId: z
    .custom<Id<'customStyles'>>(
      (value) =>
        typeof value === 'string' && value.length > 0 && value.length <= 100,
    )
    .optional(),
  styleName: z.string().trim().min(1).max(100).optional(),
  budget: z
    .union([z.number(), z.null()])
    .transform((value, context) => {
      if (value === null) {
        context.addIssue({
          code: 'custom',
          message: 'Enter your space budget.',
        });
        return z.NEVER;
      }

      return value;
    })
    .pipe(
      z.number().min(minimumAverageRoomBudget).max(maximumAverageRoomBudget),
    ),
});

/** Keep the chosen style separate from notes; compose the API brief only at submission. */
export function getDesignBrief(style: StyleSelection | null, brief: string) {
  return [style?.prompt, brief.trim()].filter(Boolean).join('\n\n');
}

export const designFlowFormSchema = designFlowSchema
  .omit({ brief: true, styleName: true, customStyleId: true })
  .extend({
    brief: z.string(),
    selectedStyle: styleSelectionSchema.nullable(),
    isPhotoValidating: z.boolean(),
  })
  .transform(
    ({
      selectedStyle,
      brief,
      isPhotoValidating,
      ...request
    }): z.input<typeof designFlowSchema> => ({
      ...request,
      brief: getDesignBrief(selectedStyle, brief),
      styleName: selectedStyle?.name,
      customStyleId:
        selectedStyle?.source === 'custom'
          ? selectedStyle.customStyleId
          : undefined,
    }),
  )
  .pipe(designFlowSchema);

export type DesignFlowFormValues = z.input<typeof designFlowFormSchema>;

export const designFlowDefaultValues: DesignFlowFormValues = {
  photo: null,
  category: 'interior',
  changeFlexibility: 'styling-only',
  brief: '',
  selectedStyle: null,
  budget: 1200,
  isPhotoValidating: false,
};

export const designUploadResponseSchema = z.object({
  storageId: z.string().min(1),
});

export type RoomPhoto = z.infer<typeof roomPhotoSchema>;
