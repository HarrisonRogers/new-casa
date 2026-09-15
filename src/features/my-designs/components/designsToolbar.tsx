import {
  designCategories,
  designCategoryLabels,
} from '../../../../shared/designCategory';
import type { DesignCategory } from '../../../../shared/designCategory';
import { Search } from 'lucide-react';

import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { designSortOptions, isDesignSort } from '../myDesignsTypes';
import type { DesignSort } from '../myDesignsTypes';

type DesignsToolbarProps = {
  category?: DesignCategory;
  onCategoryChange: (category?: DesignCategory) => void;
  resultCount?: number;
  search: string;
  sort: DesignSort;
  onSearchChange: (value: string) => void;
  onSortChange: (value: DesignSort) => void;
};

export function DesignsToolbar({
  category,
  onCategoryChange,
  resultCount,
  search,
  sort,
  onSearchChange,
  onSortChange,
}: DesignsToolbarProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div
        role="group"
        aria-label="Filter designs by category"
        className="flex gap-1 rounded-xl border bg-card p-1"
      >
        {[undefined, ...designCategories].map((value) => (
          <button
            key={value ?? 'all'}
            type="button"
            aria-pressed={category === value}
            onClick={() => onCategoryChange(value)}
            className={`rounded-lg px-3 py-2 text-xs font-medium ${category === value ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`}
          >
            {value ? designCategoryLabels[value] : 'All'}
          </button>
        ))}
      </div>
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
          {resultCount === undefined
            ? '— designs'
            : `${resultCount} ${resultCount === 1 ? 'design' : 'designs'}`}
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
      </div>
    </div>
  );
}
