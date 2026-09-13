import { Link } from '@tanstack/react-router';
import { Fragment } from 'react';

const legalLinks = [
  { to: '/privacy', label: 'Privacy Policy' },
  { to: '/terms', label: 'Terms & Conditions' },
] as const;

export function LegalFooter() {
  return (
    <footer className="relative px-6 py-6 text-sm text-brand-foreground/65">
      <nav
        aria-label="Legal"
        className="flex items-center justify-center gap-3"
      >
        {legalLinks.map((link, index) => (
          <Fragment key={link.to}>
            {index > 0 && <span aria-hidden="true">·</span>}
            <Link
              to={link.to}
              className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
            >
              {link.label}
            </Link>
          </Fragment>
        ))}
      </nav>
    </footer>
  );
}
