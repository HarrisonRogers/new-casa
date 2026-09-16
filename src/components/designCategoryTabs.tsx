import {
  designCategories,
  designCategoryLabels,
} from '../../shared/designCategory';
import {
  TabsList,
  TabsTab,
} from '@/components/animate-ui/components/base/tabs';
import { cn } from '@/lib/utils';

export function DesignCategoryTabs({
  ariaLabel,
  includeAll = false,
  className,
}: {
  ariaLabel: string;
  includeAll?: boolean;
  className?: string;
}) {
  const categories = includeAll
    ? (['all', ...designCategories] as const)
    : designCategories;

  return (
    <TabsList
      aria-label={ariaLabel}
      className={cn(
        'h-auto w-full gap-1 rounded-xl border p-1 sm:w-fit',
        className,
      )}
      highlightClassName="rounded-lg"
    >
      {categories.map((category) => (
        <TabsTab
          key={category}
          value={category}
          className="h-8 rounded-lg px-3 text-xs"
        >
          {category === 'all' ? 'All' : designCategoryLabels[category]}
        </TabsTab>
      ))}
    </TabsList>
  );
}
