import CardNav from '@/components/cardNav';
import { HomeHero } from '@/features/home/components/homeHero';

const navItems = [
  {
    label: 'About',
    bgColor: 'var(--chart-5)',
    textColor: '#f6f3ea',
    links: [
      { label: 'Company', ariaLabel: 'About Company' },
      { label: 'Careers', ariaLabel: 'About Careers' },
    ],
  },
  {
    label: 'Projects',
    bgColor: 'var(--chart-4)',
    textColor: '#f6f3ea',
    links: [
      { label: 'Featured', ariaLabel: 'Featured Projects' },
      { label: 'Case Studies', ariaLabel: 'Project Case Studies' },
    ],
  },
  {
    label: 'Contact',
    bgColor: 'var(--chart-3)',
    textColor: '#071b14',
    links: [
      { label: 'Email', ariaLabel: 'Email us' },
      { label: 'Twitter', ariaLabel: 'Twitter' },
      { label: 'LinkedIn', ariaLabel: 'LinkedIn' },
    ],
  },
];

export function HomePage() {
  return (
    <main className="relative min-h-svh overflow-hidden text-[#f6f3ea]">
      <CardNav
        logo="/logo192.png"
        items={navItems}
        ease="power3.out"
        theme="dark"
        menuColor="#f6f3ea"
        buttonBgColor="#86efc2"
        buttonTextColor="#86efc2"
      />

      <HomeHero />
    </main>
  );
}
