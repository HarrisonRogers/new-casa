import type { ComponentProps } from 'react';
import { useReducedMotion } from 'motion/react';
import { TabsPanel } from '@/components/animate-ui/components/base/tabs';
import type { TabsPanelProps } from '@/components/animate-ui/components/base/tabs';
import { cn } from '@/lib/utils';

/** Keep outgoing and incoming panels in the same position while they fade. */
export function FadeTabsPanels({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('grid', className)} {...props} />;
}

export function FadeTabsPanel({ className, ...props }: TabsPanelProps) {
  const reduceMotion = useReducedMotion();

  return (
    <TabsPanel
      {...props}
      className={cn('col-start-1 row-start-1 self-start', className)}
      layout={false}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.2, ease: 'easeOut' }}
    />
  );
}
