import CardNav from '@/components/cardNav';
import { HomeClosingInvitation } from '@/features/home/components/homeClosingInvitation';
import { HomeDesignJourney } from '@/features/home/components/homeDesignJourney';
import { HomeFeatures } from '@/features/home/components/homeFeatures';
import { HomeHero } from '@/features/home/components/homeHero';
import { HomeStyleGallery } from '@/features/home/components/homeStyleGallery';
import { LegalFooter } from '@/features/legal/components/legalFooter';

const navItems = [
  {
    label: 'About',
    className: 'bg-brand-dark text-brand-foreground',
    links: [
      { label: 'Company', ariaLabel: 'About Company' },
      { label: 'Careers', ariaLabel: 'About Careers' },
    ],
  },
  {
    label: 'Projects',
    className: 'bg-brand text-brand-foreground',
    links: [
      { label: 'Featured', ariaLabel: 'Featured Projects' },
      { label: 'Case Studies', ariaLabel: 'Project Case Studies' },
    ],
  },
  {
    label: 'Contact',
    className: 'bg-brand-light text-brand-light-foreground',
    links: [
      { label: 'Email', ariaLabel: 'Email us' },
      { label: 'Twitter', ariaLabel: 'Twitter' },
      { label: 'LinkedIn', ariaLabel: 'LinkedIn' },
    ],
  },
];

export function HomePage() {
  return (
    <div className="relative min-h-svh overflow-hidden text-brand-foreground">
      <CardNav
        logo="/logo192.png"
        items={navItems}
        ease="power3.out"
        theme="dark"
        baseColor="var(--brand-surface)"
        menuColor="var(--brand-foreground)"
        buttonBgColor="#86efc2"
        buttonTextColor="var(--brand-accent)"
      />

      <main>
        <HomeHero />
        <HomeFeatures />
        <HomeStyleGallery />
        <HomeDesignJourney />
        <HomeClosingInvitation />
      </main>
      <LegalFooter />
    </div>
  );
}
