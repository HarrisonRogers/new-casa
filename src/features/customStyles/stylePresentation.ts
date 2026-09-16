import { z } from 'zod';
import type { Doc, Id } from '../../../convex/_generated/dataModel';

const stylePresentationSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(100),
  description: z.string(),
  palette: z.array(z.string()).readonly(),
  paletteLabel: z.string(),
  prompt: z.string().trim().min(1).max(4000),
});
export type StylePresentation = z.infer<typeof stylePresentationSchema>;
export const styleSelectionSchema = z.discriminatedUnion('source', [
  stylePresentationSchema.extend({
    source: z.literal('preset'),
    category: z.string().min(1),
  }),
  stylePresentationSchema.extend({
    source: z.literal('custom'),
    customStyleId: z.custom<Id<'customStyles'>>(
      (value) =>
        typeof value === 'string' && value.length > 0 && value.length <= 100,
    ),
  }),
]);
export type StyleSelection = z.infer<typeof styleSelectionSchema>;
export function presentCustomStyle(style: Doc<'customStyles'>): StyleSelection {
  return {
    source: 'custom',
    id: style._id,
    customStyleId: style._id,
    name: style.name,
    description: style.description,
    palette: style.palette.map((colour) => colour.hex),
    paletteLabel: style.palette.map((colour) => colour.label).join(', '),
    prompt: style.prompt,
  };
}
