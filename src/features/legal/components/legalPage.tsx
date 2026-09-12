import { Link } from '@tanstack/react-router';
import { policyPublication } from '../legalPolicy';
import type { LegalPolicy } from '../legalPolicy';
import { LegalFooter } from './legalFooter';

export function LegalPage({ policy }: { policy: LegalPolicy }) {
  return (
    <div className="min-h-svh bg-brand-surface text-brand-foreground">
      <header className="mx-auto max-w-3xl px-6 pt-8 sm:pt-12">
        <Link
          to="/"
          className="rounded-sm text-sm text-brand-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
        >
          ← Back to NewCasa AI
        </Link>
      </header>
      <main className="mx-auto max-w-3xl px-6 pt-12 pb-20 sm:pt-16">
        <h1 className="font-heading text-4xl leading-tight tracking-tight sm:text-5xl">
          {policy.title}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-brand-foreground/70">
          {policy.description}
        </p>
        <p className="mt-5 text-sm text-brand-foreground/60">
          Draft updated{' '}
          <time dateTime={policyPublication.updatedAt}>
            {policyPublication.updatedLabel}
          </time>
        </p>
        <aside
          aria-label="Publication status"
          className="mt-8 rounded-xl border border-brand-accent/25 bg-brand-accent/5 p-5 text-sm leading-relaxed text-brand-foreground/80"
        >
          Draft for review — not yet in effect. Contact details and launch
          policies are being finalised before publication.
        </aside>
        <article className="mt-12 space-y-10" aria-label={policy.title}>
          {policy.sections.map((section) => (
            <section key={section.id} aria-labelledby={section.id}>
              <h2
                id={section.id}
                className="text-xl font-semibold tracking-tight"
              >
                {section.title}
              </h2>
              <div className="mt-4 space-y-4 text-base leading-7 text-brand-foreground/75">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
          <section aria-labelledby="contact">
            <h2 id="contact" className="text-xl font-semibold tracking-tight">
              Contact Htech
            </h2>
            <p className="mt-4 text-base leading-7 text-brand-foreground/75">
              {policyPublication.contactEmail ? (
                <>
                  For support, privacy requests or questions about these terms,
                  email{' '}
                  <a
                    className="text-brand-accent underline underline-offset-4"
                    href={`mailto:${policyPublication.contactEmail}`}
                  >
                    {policyPublication.contactEmail}
                  </a>
                  .
                </>
              ) : (
                'Htech is based in New Zealand. A support and privacy contact will be added before these draft policies take effect.'
              )}
            </p>
          </section>
        </article>
      </main>
      <LegalFooter />
    </div>
  );
}
