import { z } from 'zod';

import { supportedCountries } from '../../../../shared/countries';

const promptInputAttachmentSchema = z.object({
  id: z.string().min(1),
  type: z.literal('file'),
  mediaType: z.string().min(1),
  filename: z.string().optional(),
  url: z.string().min(1),
});

export function createChatComposerSchema(hasRoomImage: boolean) {
  return z.object({
    text: z
      .string()
      .trim()
      .min(1, 'Describe how you want the room to feel.')
      .max(4000, 'Keep your design request under 4,000 characters.'),
    files: z
      .array(promptInputAttachmentSchema)
      .min(hasRoomImage ? 0 : 1, 'Upload a clear room photo before sending.')
      .max(1, 'Upload no more than one room photo.'),
    budget: z
      .number({ error: 'Enter your total budget.' })
      .min(1, 'Enter a budget between 1 and 1,000,000.')
      .max(1_000_000, 'Enter a budget between 1 and 1,000,000.')
      .nullable()
      .refine((budget) => budget !== null, 'Enter your total budget.'),
    region: z.enum(supportedCountries),
    styleName: z.string().trim().min(1).max(100).optional(),
  });
}

export type ChatComposerFormValues = z.input<
  ReturnType<typeof createChatComposerSchema>
>;
