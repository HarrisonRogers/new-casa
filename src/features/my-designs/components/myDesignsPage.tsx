import { useMemo, useState } from 'react';
import { Images, SearchX, WandSparkles } from 'lucide-react';

import { type DesignListItem } from '../../../../convex/designs/validators/designListItem';
import { ButtonLink } from '@/components/ui/link';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { cn } from '@/lib/utils';
import { DesignCard } from './designCard';
import { DesignsPagination } from './designsPagination';
import { DesignsToolbar } from './designsToolbar';
import {
  designsPageSize,
  type DesignSort,
  type DesignView,
} from '../myDesignsTypes';

type MyDesignsPageProps = {
  designs: Array<DesignListItem>;
};

export function MyDesignsPage({ designs }: MyDesignsPageProps) {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<DesignSort>('recent');
  const [view, setView] = useState<DesignView>('grid');
  const [page, setPage] = useState(1);

  const visibleDesigns = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();
    const filteredDesigns = normalizedSearch
      ? designs.filter((design) =>
          [design.title, design.concept, design.styleName]
            .filter(Boolean)
            .some((value) =>
              value?.toLocaleLowerCase().includes(normalizedSearch),
            ),
        )
      : designs;

    return [...filteredDesigns].sort((first, second) => {
      if (sort === 'title') {
        return first.title.localeCompare(second.title);
      }

      if (sort === 'oldest') {
        return first.updatedAt - second.updatedAt;
      }

      return second.updatedAt - first.updatedAt;
    });
  }, [designs, search, sort]);

  const pageCount = Math.max(
    1,
    Math.ceil(visibleDesigns.length / designsPageSize),
  );
  const currentPage = Math.min(page, pageCount);
  const pagedDesigns = visibleDesigns.slice(
    (currentPage - 1) * designsPageSize,
    currentPage * designsPageSize,
  );

  return (
    <main className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-[104rem] flex-col gap-7 px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              Your spaces
            </p>
            <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              My designs
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Revisit the room images generated from your photos and briefs.
            </p>
          </div>

          {designs.length > 0 ? (
            <ButtonLink
              to="/dashboard/new-design"
              className="w-fit rounded-full"
            >
              <WandSparkles />
              Create another design
            </ButtonLink>
          ) : null}
        </div>

        {designs.length > 0 ? (
          <>
            <DesignsToolbar
              resultCount={visibleDesigns.length}
              search={search}
              sort={sort}
              view={view}
              onSearchChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              onSortChange={(value) => {
                setSort(value);
                setPage(1);
              }}
              onViewChange={setView}
            />

            {visibleDesigns.length > 0 ? (
              <>
                <section
                  aria-label="Saved designs"
                  className={cn(
                    'grid gap-5',
                    view === 'grid'
                      ? 'md:grid-cols-2 lg:grid-cols-3'
                      : 'grid-cols-1',
                  )}
                >
                  {pagedDesigns.map((design) => (
                    <DesignCard key={design._id} design={design} view={view} />
                  ))}
                </section>

                <DesignsPagination
                  page={currentPage}
                  pageCount={pageCount}
                  onPageChange={setPage}
                />
              </>
            ) : (
              <Empty className="min-h-80 rounded-2xl border border-border bg-card">
                <EmptyHeader>
                  <EmptyMedia variant="icon" className="size-11 rounded-xl">
                    <SearchX />
                  </EmptyMedia>
                  <EmptyTitle>No matching designs</EmptyTitle>
                  <EmptyDescription>
                    Try a different title, style, or design description.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            )}
          </>
        ) : (
          <Empty className="min-h-112 rounded-3xl border border-border bg-card shadow-sm">
            <EmptyHeader>
              <EmptyMedia
                variant="icon"
                className="size-12 rounded-2xl bg-primary/10 text-primary"
              >
                <Images className="size-5" />
              </EmptyMedia>
              <EmptyTitle className="font-heading text-xl">
                Your first room starts here
              </EmptyTitle>
              <EmptyDescription className="max-w-md text-sm leading-6">
                Create a room design from a photo and a short brief, and the
                generated image will appear here.
              </EmptyDescription>
            </EmptyHeader>
            <ButtonLink to="/dashboard/new-design" className="rounded-full">
              <WandSparkles />
              Create a design
            </ButtonLink>
          </Empty>
        )}
      </div>
    </main>
  );
}
