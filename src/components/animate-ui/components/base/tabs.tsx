import type {
  TabsListProps as TabsPrimitiveListProps,
  TabsPanelProps as TabsPrimitivePanelProps,
  TabsPanelsProps as TabsPrimitivePanelsProps,
  TabsProps as TabsPrimitiveProps,
  TabsTabProps as TabsPrimitiveTabProps,
} from '@/components/animate-ui/primitives/base/tabs';
import {
  Tabs as TabsPrimitive,
  TabsList as TabsListPrimitive,
  TabsIndicator as TabsIndicatorPrimitive,
  TabsPanel as TabsPanelPrimitive,
  TabsPanels as TabsPanelsPrimitive,
  TabsTab as TabsTabPrimitive,
} from '@/components/animate-ui/primitives/base/tabs';
import { cn } from '@/lib/utils';

type TabsProps = TabsPrimitiveProps;

function Tabs({ className, ...props }: TabsProps) {
  return (
    <TabsPrimitive
      className={cn('flex flex-col gap-2', className)}
      {...props}
    />
  );
}

type TabsListProps = TabsPrimitiveListProps & {
  highlightClassName?: string;
};

function TabsList({
  className,
  highlightClassName,
  children,
  ...props
}: TabsListProps) {
  return (
    <TabsListPrimitive
      className={cn(
        'relative isolate bg-card text-foreground inline-flex h-9 w-fit items-center justify-center rounded-lg p-[3px]',
        className,
      )}
      {...props}
    >
      {/* Keep one indicator mounted so interrupted tab changes cannot leave it faded out. */}
      <TabsIndicatorPrimitive
        className={cn(
          'pointer-events-none absolute z-0 left-[var(--active-tab-left)] top-[var(--active-tab-top)] h-[var(--active-tab-height)] w-[var(--active-tab-width)] rounded-md border border-transparent bg-primary shadow-sm transition-[left,top,width,height] duration-300 ease-in-out motion-reduce:transition-none',
          highlightClassName,
        )}
      />
      {children}
    </TabsListPrimitive>
  );
}

type TabsTabProps = TabsPrimitiveTabProps;

function TabsTab({ className, ...props }: TabsTabProps) {
  return (
    <TabsTabPrimitive
      className={cn(
        "relative z-10 data-[active]:text-primary-foreground focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring text-foreground inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium whitespace-nowrap transition-colors duration-500 ease-in-out focus-visible:ring-[3px] focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

type TabsPanelsProps = TabsPrimitivePanelsProps;

function TabsPanels(props: TabsPanelsProps) {
  return <TabsPanelsPrimitive {...props} />;
}

type TabsPanelProps = TabsPrimitivePanelProps;

function TabsPanel({ className, ...props }: TabsPanelProps) {
  return (
    <TabsPanelPrimitive
      className={cn('flex-1 outline-none', className)}
      {...props}
    />
  );
}

export {
  Tabs,
  TabsList,
  TabsTab,
  TabsPanels,
  TabsPanel,
  type TabsProps,
  type TabsListProps,
  type TabsTabProps,
  type TabsPanelsProps,
  type TabsPanelProps,
};
