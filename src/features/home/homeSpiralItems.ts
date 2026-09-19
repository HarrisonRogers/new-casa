import type { InfiniteSpiralItem } from '@/components/infiniteSpiral';
import { homeStyles } from '@/features/home/homeStyles';

export const homeSpiralItems: InfiniteSpiralItem[] = [
  {
    id: 'warm-oak-japandi-living-room',
    src: '/images/home/warmOakJapandiLivingRoom.jpg',
    alt: 'Warm oak Japandi living room design',
  },
  {
    id: 'terracotta-olive-courtyard',
    src: '/images/home/terracottaOliveCourtyard.jpg',
    alt: 'Terracotta and olive courtyard design',
  },
  {
    id: 'balanced-garden-view-lounge',
    src: '/images/home/balancedGardenViewLounge.jpg',
    alt: 'Balanced garden-view lounge design',
  },
  {
    id: 'warm-timber-kitchen-nook',
    src: '/images/home/warmTimberKitchenNook.jpg',
    alt: 'Warm timber kitchen nook design',
  },
  {
    id: 'olive-and-ochre-harvest-table',
    src: '/images/home/oliveAndOchreHarvestTable.jpg',
    alt: 'Olive and ochre harvest table design',
  },
  ...homeStyles.map((style) => ({
    id: `mood-${style.name}`,
    src: style.image,
    alt: style.alt,
  })),
];
