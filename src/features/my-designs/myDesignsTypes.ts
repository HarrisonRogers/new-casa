export const designsPageSize = 6;

export const designSortOptions = [
  { value: 'recent', label: 'Recently updated' },
  { value: 'oldest', label: 'Oldest updated' },
  { value: 'title', label: 'Title A–Z' },
] as const;

export type DesignSort = (typeof designSortOptions)[number]['value'];

export function isDesignSort(value: unknown): value is DesignSort {
  return designSortOptions.some((option) => option.value === value);
}
