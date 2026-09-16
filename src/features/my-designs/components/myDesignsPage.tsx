import type { DesignCategory } from '../../../../shared/designCategory';
import { useMemo, useState } from 'react';
import { convexQuery } from '@convex-dev/react-query';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../../convex/_generated/api';

import type { CurrentUserFlythroughs } from '../../../../convex/roomFlythroughs/validators/roomFlythrough';
import { DesignsResults } from './designsResults';
import { DesignsPagination } from './designsPagination';
import { DesignsToolbar } from './designsToolbar';
import { MyDesignsHeader } from './myDesignsHeader';
import { designsPageSize } from '../myDesignsTypes';
import type { DesignSort } from '../myDesignsTypes';

type MyDesignsPageProps = {
  category?: DesignCategory;
  onCategoryChange: (category?: DesignCategory) => void;
  flythroughs: CurrentUserFlythroughs;
};

export function MyDesignsPage({
  flythroughs,
  category,
  onCategoryChange,
}: MyDesignsPageProps) {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<DesignSort>('recent');
  const [page, setPage] = useState(1);
  // Category is part of the Convex query key, so revisited filters reuse their
  // live cached results. A new category loads without suspending the toolbar.
  const {
    data: designs = [],
    isPending,
    isError,
    isFetching,
    refetch,
  } = useQuery(
    convexQuery(api.designs.queries.listCurrentUserDesigns.list, {
      conversationsOnly: true,
      category,
    }),
  );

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
        <MyDesignsHeader />

        <DesignsToolbar
          category={category}
          onCategoryChange={(value) => {
            onCategoryChange(value);
            setPage(1);
          }}
          resultCount={isPending || isError ? undefined : visibleDesigns.length}
          search={search}
          sort={sort}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          onSortChange={(value) => {
            setSort(value);
            setPage(1);
          }}
        />

        <DesignsResults
          designs={pagedDesigns}
          flythroughs={flythroughs}
          isPending={isPending}
          isError={isError}
          isRetrying={isFetching}
          isEmptyLibrary={!category && !search.trim() && designs.length === 0}
          onRetry={() => void refetch()}
        />
        {!isPending && !isError && visibleDesigns.length > 0 && (
          <DesignsPagination
            page={currentPage}
            pageCount={pageCount}
            onPageChange={setPage}
          />
        )}
      </div>
    </main>
  );
}
