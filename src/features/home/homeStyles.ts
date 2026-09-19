// Reference photography from Unsplash, used as inspiration rather than AI results.
export const homeStyles = [
  {
    name: 'Warm minimal',
    mood: 'Less noise. More calm.',
    description: 'Airy spaces, warm wood, and just enough of everything.',
    image: '/images/spiralPlaceholder.jpg',
    alt: 'Light-filled living room with neutral seating and warm wooden accents',
    palette: ['#ded7c8', '#b69c7a', '#736952', '#393c31'],
    materials: 'Natural oak · Soft linen · Warm neutrals',
  },
  {
    name: 'Soft organic',
    mood: 'A little closer to nature.',
    description:
      'Earthy textures and easy layers that make a room feel lived in.',
    // https://images.unsplash.com/photo-1616486338812-3dadae4b4ace
    image: '/images/home/softOrganic.jpg',
    alt: 'Sage and cream living room with woven wall art, plants, and a round wood table',
    palette: ['#e6e2d7', '#b5baa8', '#aa916b', '#505947'],
    materials: 'Woven textures · Sage green · Natural fibres',
  },
  {
    name: 'Quiet luxury',
    mood: 'Considered, down to the details.',
    description: 'Sculptural shapes and rich materials with room to breathe.',
    // https://images.unsplash.com/photo-1600607687920-4e2a09cf159d
    image: '/images/home/quietLuxury.jpg',
    alt: 'Modern dining space with sculptural chairs, stone walls, and floor-to-ceiling glass',
    palette: ['#dbd8d1', '#a2a09b', '#92735a', '#30312f'],
    materials: 'Sculptural forms · Stone · Deep charcoal',
  },
] as const;
