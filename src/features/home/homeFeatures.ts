type FeatureImage = {
  src: string;
  alt: string;
  label: string;
};

export type HomeFeature = {
  id: string;
  title: string;
  description: string;
  preview: 'comparison' | 'video';
  images: FeatureImage[];
};

// Swap these demo image paths for the final room and redesign images.
const demoImage = '/images/spiralPlaceholder.jpg';

export const homeFeatures: HomeFeature[] = [
  {
    id: 'room-redesign',
    title: 'From photo to redesign',
    description:
      'Use our AI tools to redesign your home exactly the way you want it. Start with a photo, share your style, and see your space reimagined.',
    preview: 'comparison',
    images: [
      { src: demoImage, alt: 'Demo room photo', label: 'Your room' },
      { src: demoImage, alt: 'Demo redesign photo', label: 'Reimagined' },
    ],
  },
  {
    id: 'video-fly-throughs',
    title: 'Step inside your design',
    description:
      'Explore your redesigned home with immersive video fly-throughs. See how every corner connects and get a feel for the space before making a change.',
    preview: 'video',
    images: [
      {
        src: demoImage,
        alt: 'Demo room for a video fly-through',
        label: 'Video fly-throughs',
      },
    ],
  },
];
