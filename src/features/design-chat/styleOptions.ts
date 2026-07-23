export const styleOptions = [
  {
    id: 'warm-minimal',
    name: 'Warm minimal',
    description: 'Light wood, soft neutrals, and less visual clutter.',
    prompt:
      'Make my dorm feel warm and minimal with light wood, soft neutral bedding, and smart hidden storage.',
  },
  {
    id: 'japandi-calm',
    name: 'Japandi calm',
    description: 'Natural textures, clean lines, and a grounded palette.',
    prompt:
      'Create a calm Japandi dorm room with natural textures, clean lines, warm lighting, and functional storage.',
  },
  {
    id: 'feng-shui-flow',
    name: 'Feng shui flow',
    description: 'A balanced layout with a clear, restful flow.',
    prompt:
      'Rework my dorm using feng shui principles, with a balanced layout, a calm sleep area, and an uncluttered path through the room.',
  },
  {
    id: 'soft-industrial',
    name: 'Soft industrial',
    description: 'Dark accents softened with warm textiles and timber.',
    prompt:
      'Give my dorm a soft industrial style with black accents, warm timber, cozy textiles, and practical study lighting.',
  },
] as const;

export type StyleOption = (typeof styleOptions)[number];
