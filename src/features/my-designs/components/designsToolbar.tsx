import { Grid2X2, List, Search } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  designSortOptions,
  isDesignSort,
  type DesignSort,
  type DesignView,
} from '../myDesignsTypes';

type DesignsToolbarProps = {
  resultCount: number;
  search: string;
  sort: DesignSort;
  view: DesignView;
  onSearchChange: (value: string) => void;
  onSortChange: (value: DesignSort) => void;
  onViewChange: (value: DesignView) => void;
};

export function DesignsToolbar({
  resultCount,
  search,
  sort,
  view,
  onSearchChange,
  onSortChange,
  onViewChange,
}: DesignsToolbarProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <label className="relative block w-full lg:max-w-md">
        <span className="sr-only">Search designs</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search your designs"
          className="h-10 rounded-xl bg-card pl-9 text-sm"
        />
      </label>

      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-auto text-xs text-muted-foreground lg:mr-1">
          {resultCount} {resultCount === 1 ? 'design' : 'designs'}
        </span>

        <Select
          value={sort}
          onValueChange={(value) => {
            if (isDesignSort(value)) {
              onSortChange(value);
            }
          }}
        >
          <SelectTrigger className="h-10 min-w-40 rounded-xl bg-card text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {designSortOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div
          className="hidden items-center rounded-xl border border-input bg-card p-1 md:flex"
          aria-label="Design layout"
        >
          <Button
            type="button"
            size="icon-sm"
            variant={view === 'grid' ? 'secondary' : 'ghost'}
            className="rounded-lg"
            aria-label="Grid view"
            aria-pressed={view === 'grid'}
            onClick={() => onViewChange('grid')}
          >
            <Grid2X2 />
          </Button>
          <Button
            type="button"
            size="icon-sm"
            variant={view === 'list' ? 'secondary' : 'ghost'}
            className="rounded-lg"
            aria-label="List view"
            aria-pressed={view === 'list'}
            onClick={() => onViewChange('list')}
          >
            <List />
          </Button>
        </div>
      </div>
    </div>
  );
}
