import { z } from 'zod';

import {
  changeFlexibilityOptions,
  countryOptions,
  maximumAverageRoomBudget,
  minimumAverageRoomBudget,
} from '@/features/onboarding/onboardingOptions';

const countrySchema = z.enum(countryOptions.map((option) => option.name));
const changeFlexibilitySchema = z.enum(
  changeFlexibilityOptions.map((option) => option.id),
);

export const onboardingSchema = z.object({
  country: z.union([countrySchema, z.null()]).transform((value, context) => {
    if (value === null) {
      context.addIssue({
        code: 'custom',
        message: 'Choose where you are designing from.',
      });
      return z.NEVER;
    }

    return value;
  }),
  averageRoomBudget: z
    .union([z.number(), z.null()])
    .transform((value, context) => {
      if (value === null) {
        context.addIssue({
          code: 'custom',
          message: 'Enter your average room budget.',
        });
        return z.NEVER;
      }

      return value;
    })
    .pipe(
      z
        .number()
        .finite()
        .min(minimumAverageRoomBudget)
        .max(maximumAverageRoomBudget),
    ),
  changeFlexibility: z
    .union([changeFlexibilitySchema, z.null()])
    .transform((value, context) => {
      if (value === null) {
        context.addIssue({
          code: 'custom',
          message: 'Choose how much you can change.',
        });
        return z.NEVER;
      }

      return value;
    }),
});

export const onboardingDefaultValues: z.input<typeof onboardingSchema> = {
  country: null,
  averageRoomBudget: null,
  changeFlexibility: null,
};
