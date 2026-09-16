import { z } from 'zod';
import { designCategorySchema } from './designCategory';

export const maximumInspirationImageBytes = 384 * 1024;
export const inspirationAnalysisTimeoutMs = 35_000;

const paletteSchema = z
  .array(
    z.object({
      label: z.string().trim().min(1).max(60),
      hex: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a six-digit HEX colour.'),
      role: z.enum(['base', 'secondary', 'accent']),
    }),
  )
  .min(3)
  .max(6);

export const customStyleContentSchema = z.object({
  category: designCategorySchema.optional(),
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().min(1).max(500),
  palette: paletteSchema,
  materials: z.array(z.string().trim().min(1).max(100)).min(1).max(10),
  mood: z.string().trim().min(1).max(500),
  prompt: z.string().trim().min(1).max(4000),
});

// Explicit colour codes make palette/prompt drift visible before a style is saved.
export const customStyleSchema = customStyleContentSchema.superRefine(
  (style, ctx) => {
    const colours = new Set(
      style.palette.map((colour) => colour.hex.toUpperCase()),
    );
    const promptColours = new Set(
      (style.prompt.match(/#[0-9a-fA-F]{6}\b/g) ?? []).map((hex) =>
        hex.toUpperCase(),
      ),
    );
    if (
      colours.size !== promptColours.size ||
      [...colours].some((hex) => !promptColours.has(hex))
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['prompt'],
        message:
          'The generated prompt must include every palette HEX colour and no additional colours.',
      });
    }
  },
);

export type CustomStyleContent = z.infer<typeof customStyleContentSchema>;
