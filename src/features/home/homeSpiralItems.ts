import type { InfiniteSpiralItem } from '@/components/infiniteSpiral';

// Replace these entries with your room images when they are ready.
// Placeholder source: https://images.unsplash.com/photo-1600210492486-724fe5c67fb0
export const homeSpiralItems: InfiniteSpiralItem[] = Array.from(
  { length: 10 },
  (_, index) => ({
    id: `room-preview-${index + 1}`,
    src: '/images/spiralPlaceholder.jpg',
    alt: 'Placeholder living room with neutral seating and natural light',
  }),
);
