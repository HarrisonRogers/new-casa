export const styleCategories = [
  {
    id: 'signature',
    label: 'Signature',
    description: 'Calm, versatile directions for everyday rooms.',
  },
  {
    id: 'playful',
    label: 'Playful',
    description: 'Bolder ideas with a strong point of view.',
  },
  {
    id: 'celebrations',
    label: 'Celebrations',
    description: 'Seasonal rooms for holidays and special moments.',
  },
] as const;

export const styleOptions = [
  {
    id: 'warm-minimal',
    name: 'Warm minimal',
    category: 'signature',
    description: 'Light wood, soft neutrals, and less visual clutter.',
    palette: ['#E8DDCE', '#B88B65', '#66705B'],
    paletteLabel: 'Oat, warm oak, and sage',
    prompt:
      'Make this room feel warm and minimal with light wood, soft neutral textures, and smart hidden storage that suits how the room is used.',
  },
  {
    id: 'japandi-calm',
    name: 'Japandi calm',
    category: 'signature',
    description: 'Natural textures, clean lines, and a grounded palette.',
    palette: ['#D6C7AE', '#8B735C', '#343A32'],
    paletteLabel: 'Sand, walnut, and charcoal',
    prompt:
      'Create a calm Japandi room with natural textures, clean lines, warm lighting, and functional storage.',
  },
  {
    id: 'feng-shui-flow',
    name: 'Feng shui flow',
    category: 'signature',
    description: 'A balanced layout with a clear, restful flow.',
    palette: ['#E8E1D4', '#94A78D', '#9B6F55'],
    paletteLabel: 'Linen, soft green, and clay',
    prompt:
      'Rework this room using feng shui principles, with a balanced layout, clearly defined functional areas, and uncluttered paths through the room.',
  },
  {
    id: 'soft-industrial',
    name: 'Soft industrial',
    category: 'signature',
    description: 'Dark accents softened with warm textiles and timber.',
    palette: ['#343536', '#A16F4B', '#D6C8B7'],
    paletteLabel: 'Graphite, rust, and warm linen',
    prompt:
      'Give this room a soft industrial style with black accents, warm timber, cozy textiles, and practical lighting for the room’s purpose.',
  },
  {
    id: 'eighties-memphis',
    name: '80s Memphis',
    category: 'playful',
    description: 'Graphic shapes, squiggles, and unapologetic colour.',
    palette: ['#F7D447', '#EF5DA8', '#3AB7BF'],
    paletteLabel: 'Sunshine, hot pink, and turquoise',
    prompt:
      'Transform this room with a playful 1980s Memphis direction using bold geometric forms, colour blocking, graphic patterns, and a few sculptural accents while keeping the layout practical and the result polished rather than chaotic.',
  },
  {
    id: 'seventies-groove',
    name: '70s groove',
    category: 'playful',
    description: 'Low silhouettes, amber light, and earthy curves.',
    palette: ['#C56A3D', '#D9A441', '#65513C'],
    paletteLabel: 'Burnt orange, mustard, and walnut',
    prompt:
      'Give this room a warm 1970s-inspired look with low rounded furniture, walnut tones, burnt orange and mustard accents, tactile fabrics, and flattering amber light without making it feel like a film set.',
  },
  {
    id: 'dopamine-pop',
    name: 'Dopamine pop',
    category: 'playful',
    description: 'Happy colour clashes and cheerful statement pieces.',
    palette: ['#FF654F', '#7C5CFC', '#62D18B'],
    paletteLabel: 'Tangerine, violet, and mint',
    prompt:
      'Create a joyful dopamine-decor room with confident colour, playful shapes, and a handful of cheerful statement pieces, balanced by enough visual breathing room to stay comfortable and usable.',
  },
  {
    id: 'dark-academia',
    name: 'Dark academia',
    category: 'playful',
    description: 'Old books, deep timber, brass, and scholarly drama.',
    palette: ['#283127', '#6D2433', '#B58A52'],
    paletteLabel: 'Forest, oxblood, and antique brass',
    prompt:
      'Style this room in a refined dark academia direction with deep timber, oxblood and forest accents, warm pools of light, vintage-inspired storage, and scholarly details that still suit the room’s real function.',
  },
  {
    id: 'storybook-cottage',
    name: 'Storybook cottage',
    category: 'playful',
    description: 'Florals, painted timber, and collected vintage charm.',
    palette: ['#E6D8C5', '#879A73', '#B36B72'],
    paletteLabel: 'Cream, garden green, and faded rose',
    prompt:
      'Turn this room into a storybook cottage interior with gentle florals, painted timber, soft checks, collected vintage-inspired details, and cozy practical storage while preserving the existing architecture.',
  },
  {
    id: 'retro-future',
    name: 'Retro future',
    category: 'playful',
    description: 'Space-age curves, chrome, and cinematic lighting.',
    palette: ['#DADDE2', '#F56E5B', '#5367A8'],
    paletteLabel: 'Chrome, coral, and cosmic blue',
    prompt:
      'Reimagine this room with an optimistic retro-futurist mood using space-age curves, selective chrome, glossy accents, and atmospheric lighting while keeping every addition believable, comfortable, and attainable.',
  },
  {
    id: 'halloween-gothic',
    name: 'Halloween gothic',
    category: 'celebrations',
    description: 'Elegant shadows, candlelight, and a little mischief.',
    palette: ['#1C1B20', '#6F243B', '#D47B35'],
    paletteLabel: 'Ink, burgundy, and pumpkin',
    prompt:
      'Dress this room for an elegant Halloween with moody layered lighting, black and burgundy textiles, aged-metal accents, sculptural candles, and restrained pumpkin details. Keep it atmospheric, sophisticated, and easy to live in rather than turning it into a haunted-house set.',
  },
  {
    id: 'cozy-christmas',
    name: 'Cozy Christmas',
    category: 'celebrations',
    description: 'Evergreen, warm lights, and fireside comfort.',
    palette: ['#244C3C', '#9F2D35', '#E2C18A'],
    paletteLabel: 'Evergreen, cranberry, and candlelight',
    prompt:
      'Create a cozy Christmas version of this room with warm lights, natural evergreen accents, cranberry textiles, subtle ribbon and garland details, and comfortable winter layers while respecting the room’s layout and avoiding excessive decorations.',
  },
  {
    id: 'lunar-new-year',
    name: 'Lunar New Year',
    category: 'celebrations',
    description: 'Lucky red, glowing lanterns, and festive warmth.',
    palette: ['#B3262D', '#E4AF45', '#24282D'],
    paletteLabel: 'Lucky red, gold, and ink',
    prompt:
      'Prepare this room for a warm, contemporary Lunar New Year gathering with a considered red and gold palette, soft lantern-like lighting, blossom accents, and an open layout for hosting. Keep cultural details tasteful and avoid visual clutter.',
  },
  {
    id: 'diwali-glow',
    name: 'Diwali glow',
    category: 'celebrations',
    description: 'Jewel tones, marigolds, and layers of golden light.',
    palette: ['#7B2C83', '#E99A24', '#C92D48'],
    paletteLabel: 'Amethyst, marigold, and ruby',
    prompt:
      'Style this room for a joyful Diwali celebration with jewel-toned textiles, marigold accents, brass details, and safe layers of warm golden light, leaving comfortable space for family and guests and treating cultural details with care.',
  },
  {
    id: 'hanukkah-nights',
    name: 'Hanukkah nights',
    category: 'celebrations',
    description: 'Indigo, silver, and an inviting candlelit glow.',
    palette: ['#284A78', '#D8DEE7', '#E7C77B'],
    paletteLabel: 'Indigo, silver, and warm gold',
    prompt:
      'Give this room an inviting contemporary Hanukkah mood with indigo and soft silver accents, warm candlelit ambience, subtle geometric details, and a welcoming layout for gathering without over-theming the space.',
  },
  {
    id: 'valentines-romance',
    name: 'Valentine romance',
    category: 'celebrations',
    description: 'Blush layers, red accents, and flattering light.',
    palette: ['#F2C7C9', '#A63D4D', '#7B4D45'],
    paletteLabel: 'Blush, garnet, and cocoa',
    prompt:
      'Create a romantic Valentine’s version of this room using blush layers, restrained garnet accents, soft tactile fabrics, flowers, and flattering warm light. Make it intimate and grown-up rather than sugary or novelty themed.',
  },
  {
    id: 'easter-pastels',
    name: 'Easter pastels',
    category: 'celebrations',
    description: 'Fresh spring colour with light, playful details.',
    palette: ['#C7D9B7', '#E7C7D8', '#F0D78B'],
    paletteLabel: 'Mint, soft pink, and butter yellow',
    prompt:
      'Refresh this room for Easter with airy spring light, soft mint, pink, and butter-yellow accents, fresh flowers, natural woven texture, and only a few playful seasonal details so the space remains elegant and functional.',
  },
  {
    id: 'eid-moonlight',
    name: 'Eid moonlight',
    category: 'celebrations',
    description: 'Midnight blue, lantern light, and elegant hosting.',
    palette: ['#173B57', '#C9A85D', '#E9E1D0'],
    paletteLabel: 'Midnight, brushed gold, and ivory',
    prompt:
      'Prepare this room for an elegant Eid gathering with midnight blue and ivory textiles, warm lantern-style lighting, brushed-gold details, and a generous uncluttered hosting layout. Use celebratory motifs sparingly and respectfully.',
  },
  {
    id: 'midsummer-garden',
    name: 'Midsummer garden',
    category: 'celebrations',
    description: 'Wildflowers, pale timber, and endless daylight.',
    palette: ['#F2E7C7', '#7CA36E', '#6E91B7'],
    paletteLabel: 'Sun cream, meadow green, and sky blue',
    prompt:
      'Give this room a bright Midsummer celebration mood with pale timber, meadow greens, sky blue, loose wildflowers, light natural fabrics, and a relaxed communal arrangement that feels fresh rather than rustic-themed.',
  },
  {
    id: 'autumn-harvest',
    name: 'Autumn harvest',
    category: 'celebrations',
    description: 'Spiced colour, layered texture, and gathering warmth.',
    palette: ['#A85032', '#C68B3C', '#596142'],
    paletteLabel: 'Cinnamon, ochre, and olive',
    prompt:
      'Style this room for an autumn harvest gathering with cinnamon, ochre, and olive accents, layered natural textures, seasonal foliage, and a warm sociable layout. Keep the decor versatile and avoid cluttering surfaces with novelty items.',
  },
] as const;

export type StyleOption = (typeof styleOptions)[number];
export type StyleCategory = (typeof styleCategories)[number];
