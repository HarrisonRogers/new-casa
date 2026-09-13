import { z } from 'zod';

export const designRefinementSchema = z.object({
  request: z
    .string()
    .trim()
    .min(1, 'Describe what you would like to change.')
    .max(2_000, 'Keep your changes under 2,000 characters.'),
});

export const designRefinementDefaultValues = { request: '' };
