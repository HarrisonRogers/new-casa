import { z } from 'zod';

export const designFeedbackSchema = z.object({
  feedback: z
    .string()
    .trim()
    .max(500, 'Keep your feedback to 500 characters or fewer.'),
});

export const designFeedbackDefaultValues = {
  feedback: '',
};
