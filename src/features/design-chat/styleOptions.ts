export const styleOptions = [
  {
    id: 'warm-minimal',
    name: 'Warm minimal',
    description: 'Light wood, soft neutrals, and less visual clutter.',
    prompt:
      'Make this room feel warm and minimal with light wood, soft neutral textures, and smart hidden storage that suits how the room is used.',
  },
  {
    id: 'japandi-calm',
    name: 'Japandi calm',
    description: 'Natural textures, clean lines, and a grounded palette.',
    prompt:
      'Create a calm Japandi room with natural textures, clean lines, warm lighting, and functional storage.',
  },
  {
    id: 'feng-shui-flow',
    name: 'Feng shui flow',
    description: 'A balanced layout with a clear, restful flow.',
    prompt:
      'Rework this room using feng shui principles, with a balanced layout, clearly defined functional areas, and uncluttered paths through the room.',
  },
  {
    id: 'soft-industrial',
    name: 'Soft industrial',
    description: 'Dark accents softened with warm textiles and timber.',
    prompt:
      'Give this room a soft industrial style with black accents, warm timber, cozy textiles, and practical lighting for the room’s purpose.',
  },
] as const;

export type StyleOption = (typeof styleOptions)[number];
