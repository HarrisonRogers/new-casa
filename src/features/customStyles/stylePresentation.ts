import type { Doc, Id } from '../../../convex/_generated/dataModel';

export interface StylePresentation {
  id: string;
  name: string;
  description: string;
  palette: readonly string[];
  paletteLabel: string;
  prompt: string;
}
export type StyleSelection = StylePresentation &
  (
    | { source: 'preset' }
    | { source: 'custom'; customStyleId: Id<'customStyles'> }
  );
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
