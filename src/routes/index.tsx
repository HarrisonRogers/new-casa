import { createFileRoute } from '@tanstack/react-router';

import CardNav from '@/components/CardNav';
import LineWaves from '@/components/lineWaves';
import { ButtonLink } from '@/components/ui/link';
import BlurText from '@/components/blurText';

export const Route = createFileRoute('/')({ component: Home });

const navItems = [
  {
    label: 'About',
    bgColor: '#1B1722',
    textColor: '#fff',
    links: [
      { label: 'Company', ariaLabel: 'About Company' },
      { label: 'Careers', ariaLabel: 'About Careers' },
    ],
  },
  {
    label: 'Projects',
    bgColor: '#2F293A',
    textColor: '#fff',
    links: [
      { label: 'Featured', ariaLabel: 'Featured Projects' },
      { label: 'Case Studies', ariaLabel: 'Project Case Studies' },
    ],
  },
  {
    label: 'Contact',
    bgColor: '#2F293A',
    textColor: '#fff',
    links: [
      { label: 'Email', ariaLabel: 'Email us' },
      { label: 'Twitter', ariaLabel: 'Twitter' },
      { label: 'LinkedIn', ariaLabel: 'LinkedIn' },
    ],
  },
];

function Home() {
  return (
    <main className="relative h-svh overflow-hidden bg-background">
      <div className="absolute inset-0">
        <LineWaves
          enableMouseInteraction
          brightness={0.35}
          color1="#5ee9b5"
          color2="#00bc7d"
          color3="#007a55"
        />
      </div>

      <CardNav
        logo="/logo.svg"
        logoAlt="Interior AI"
        items={navItems}
        ease="power3.out"
        theme="dark"
      />

      <div className="pointer-events-none relative flex h-full items-center justify-center px-6">
        <div className="flex flex-col items-center gap-8 rounded-2xl border border-border/40 bg-background/55 px-10 py-12 text-center shadow-lg backdrop-blur-sm sm:px-14 sm:py-14">
          <BlurText
            text="Interior AI"
            delay={200}
            animateBy="words"
            direction="top"
            className="font-serif text-5xl font-semibold tracking-tight text-foreground sm:text-7xl"
          />
          <ButtonLink
            to="/dashboard"
            size="lg"
            className="pointer-events-auto"
          >
            Click to design
          </ButtonLink>
        </div>
      </div>
    </main>
  );
}
