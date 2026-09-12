import { Link } from '@tanstack/react-router';

const legalLinks = [
  { to: '/privacy', label: 'Privacy Policy' },
  { to: '/terms', label: 'Terms & Conditions' },
] as const;

export function LegalFooter() {
  return (
    <footer className="relative border-t border-brand-foreground/10 bg-brand-surface px-6 py-6 text-brand-foreground/65 sm:px-10 lg:px-12">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-sm sm:flex-row">
        <p>NewCasa AI · Htech, New Zealand</p>
        <nav
          aria-label="Legal"
          className="flex flex-wrap justify-center gap-x-6 gap-y-2"
        >
          {legalLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="rounded-sm underline-offset-4 hover:text-brand-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
