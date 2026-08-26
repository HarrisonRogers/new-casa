import { Clock3, Trophy } from 'lucide-react';

import type { ShowcaseDesign } from '../../../../convex/designs/validators/design';
import { ShowcaseCollection } from './showcaseCollection';

type ShowcasePageProps = {
  recent: Array<ShowcaseDesign>;
  top: Array<ShowcaseDesign>;
};

export function ShowcasePage({ recent, top }: ShowcasePageProps) {
  const hasDesigns = recent.length > 0 || top.length > 0;

  return (
    <main className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-[104rem] flex-col gap-10 px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        <header className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Community showcase
          </p>
          <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
            See what others are creating
          </h1>
        </header>

        {hasDesigns ? (
          <div className="space-y-12">
            {recent.length > 0 ? (
              <ShowcaseCollection
                designs={recent}
                description="The latest public rooms shared by the community."
                icon={Clock3}
                title="Recently shared"
              />
            ) : null}

            {top.length > 0 ? (
              <ShowcaseCollection
                designs={top}
                description="The public designs with the most community upvotes."
                icon={Trophy}
                title="Top upvoted"
              />
            ) : null}
          </div>
        ) : (
          <p className="py-6 text-sm text-muted-foreground">
            No public designs are available to see.
          </p>
        )}
      </div>
    </main>
  );
}
