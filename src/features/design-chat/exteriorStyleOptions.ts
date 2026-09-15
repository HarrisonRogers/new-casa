export const exteriorStyleCategories = [
  {
    id: 'landscape',
    label: 'Gardens',
    description: 'Planting and outdoor spaces suited to your site.',
  },
  {
    id: 'surfaces',
    label: 'Surfaces',
    description: 'Paving, driveways and exterior finishes.',
  },
  {
    id: 'living',
    label: 'Outdoor living',
    description: 'Practical places to relax, gather and park.',
  },
] as const;

export const exteriorStyleOptions = [
  {
    id: 'native-garden',
    name: 'Native garden',
    category: 'landscape',
    description: 'Local planting, natural textures and clear paths.',
    palette: ['#536A42', '#B2A180', '#DED4BE'],
    paletteLabel: 'Leaf, earth and sand',
    prompt:
      'Refresh this outdoor space with regionally suitable native planting, natural textures and clear access paths. Preserve terrain, boundaries and existing structures.',
  },
  {
    id: 'mediterranean-courtyard',
    name: 'Mediterranean courtyard',
    category: 'landscape',
    description: 'Terracotta, warm stone and drought-aware planting.',
    palette: ['#B76F4D', '#E6D5B6', '#73816A'],
    paletteLabel: 'Terracotta, limestone and olive',
    prompt:
      'Give this outdoor space a Mediterranean courtyard feel with terracotta planters, warm stone tones and climate-appropriate planting, preserving its layout and structures.',
  },
  {
    id: 'modern-paving',
    name: 'Modern paving',
    category: 'surfaces',
    description: 'Simple paving, tidy edges and durable materials.',
    palette: ['#8B8A85', '#D9D5CA', '#474B44'],
    paletteLabel: 'Concrete, chalk and charcoal',
    prompt:
      'Refresh the visible paths, driveway or road surface with attainable durable paving and neat edges. Preserve road alignment, terrain levels, drainage direction and boundaries.',
  },
  {
    id: 'exterior-refresh',
    name: 'Exterior refresh',
    category: 'surfaces',
    description: 'Fresh facade colours and weather-ready finishes.',
    palette: ['#E4DED1', '#696F66', '#A88159'],
    paletteLabel: 'Linen, sage and timber',
    prompt:
      'Refresh the house exterior with a coordinated weather-resistant finish palette and welcoming entrance details. Preserve the building massing, roof, doors and windows.',
  },
  {
    id: 'outdoor-lounge',
    name: 'Outdoor lounge',
    category: 'living',
    description: 'Comfortable seating and relaxed evening lighting.',
    palette: ['#BDA98C', '#F0E9DD', '#606F54'],
    paletteLabel: 'Teak, cream and fern',
    prompt:
      'Make this patio, deck, balcony or garden welcoming with appropriately scaled weather-resistant seating, planters and outdoor-rated lighting. Keep access clear and preserve existing geometry.',
  },
  {
    id: 'driveway-arrival',
    name: 'Driveway arrival',
    category: 'living',
    description: 'A practical parking space and inviting approach.',
    palette: ['#666A68', '#C6BBA6', '#58724A'],
    paletteLabel: 'Slate, gravel and green',
    prompt:
      'Improve the driveway and arrival area with tidy borders, durable surfaces and clear pedestrian and vehicle access. Keep the existing geometry. If I request a car below, position it realistically and include it in the budget.',
  },
] as const;
