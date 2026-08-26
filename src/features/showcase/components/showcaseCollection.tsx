import type { LucideIcon } from 'lucide-react';

import type { ShowcaseDesign } from '../../../../convex/designs/validators/design';
import { ShowcaseDesignCard } from './showcaseDesignCard';

type ShowcaseCollectionProps = {
  designs: Array<ShowcaseDesign>;
  description: string;
  icon: LucideIcon;
  title: string;
};

export function ShowcaseCollection({
  designs,
  description,
  icon: Icon,
  title,
}: ShowcaseCollectionProps) {
  return (
    <section
      aria-labelledby={`${title.toLowerCase().replaceAll(' ', '-')}-title`}
    >
      <header className="mb-4 flex items-start gap-3">
        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="size-4" />
        </span>
        <div>
          <h2
            id={`${title.toLowerCase().replaceAll(' ', '-')}-title`}
            className="font-heading text-xl font-semibold"
          >
            {title}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
      </header>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {designs.map((design) => (
          <ShowcaseDesignCard key={design._id} design={design} />
        ))}
      </div>
    </section>
  );
}
