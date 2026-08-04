'use client';

import { InputGroupAddon, InputGroupButton } from '@/components/ui/inputGroup';
import { Spinner } from '@/components/ui/spinner';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { type ChatStatus } from 'ai';
import { CornerDownLeftIcon, SquareIcon, XIcon } from 'lucide-react';
import {
  Children,
  type ComponentProps,
  type HTMLAttributes,
  type ReactNode,
  useCallback,
} from 'react';

type PromptInputHeaderProps = Omit<
  ComponentProps<typeof InputGroupAddon>,
  'align'
>;

export function PromptInputHeader({
  className,
  ...props
}: PromptInputHeaderProps) {
  return (
    <InputGroupAddon
      align="block-end"
      className={cn('order-first flex-wrap gap-1', className)}
      {...props}
    />
  );
}

type PromptInputFooterProps = Omit<
  ComponentProps<typeof InputGroupAddon>,
  'align'
>;

export function PromptInputFooter({
  className,
  ...props
}: PromptInputFooterProps) {
  return (
    <InputGroupAddon
      align="block-end"
      className={cn('justify-between gap-1', className)}
      {...props}
    />
  );
}

type PromptInputToolsProps = HTMLAttributes<HTMLDivElement>;

export function PromptInputTools({
  className,
  ...props
}: PromptInputToolsProps) {
  return (
    <div
      className={cn('flex min-w-0 items-center gap-1', className)}
      {...props}
    />
  );
}

type PromptInputButtonTooltip =
  | string
  | {
      content: ReactNode;
      shortcut?: string;
      side?: ComponentProps<typeof TooltipContent>['side'];
    };

type PromptInputButtonProps = ComponentProps<typeof InputGroupButton> & {
  tooltip?: PromptInputButtonTooltip;
};

export function PromptInputButton({
  variant = 'ghost',
  className,
  size,
  tooltip,
  ...props
}: PromptInputButtonProps) {
  const resolvedSize =
    size ?? (Children.count(props.children) > 1 ? 'sm' : 'icon-sm');
  const button = (
    <InputGroupButton
      className={cn(className)}
      size={resolvedSize}
      type="button"
      variant={variant}
      {...props}
    />
  );

  if (!tooltip) {
    return button;
  }

  const content = typeof tooltip === 'string' ? tooltip : tooltip.content;
  const shortcut = typeof tooltip === 'string' ? undefined : tooltip.shortcut;
  const side = typeof tooltip === 'string' ? 'top' : (tooltip.side ?? 'top');

  return (
    <Tooltip>
      <TooltipTrigger>{button}</TooltipTrigger>
      <TooltipContent side={side}>
        {content}
        {shortcut ? (
          <span className="ml-2 text-muted-foreground">{shortcut}</span>
        ) : null}
      </TooltipContent>
    </Tooltip>
  );
}

type PromptInputSubmitProps = ComponentProps<typeof InputGroupButton> & {
  status?: ChatStatus;
  onStop?: () => void;
};

export function PromptInputSubmit({
  className,
  variant = 'default',
  size = 'icon-sm',
  status,
  onStop,
  onClick,
  children,
  ...props
}: PromptInputSubmitProps) {
  const isGenerating = status === 'submitted' || status === 'streaming';
  const handleClick = useCallback(
    (event: Parameters<NonNullable<PromptInputSubmitProps['onClick']>>[0]) => {
      if (isGenerating && onStop) {
        event.preventDefault();
        onStop();
        return;
      }
      onClick?.(event);
    },
    [isGenerating, onClick, onStop],
  );

  let icon = <CornerDownLeftIcon className="size-4" />;
  if (status === 'submitted') {
    icon = <Spinner />;
  } else if (status === 'streaming') {
    icon = <SquareIcon className="size-4" />;
  } else if (status === 'error') {
    icon = <XIcon className="size-4" />;
  }

  return (
    <InputGroupButton
      aria-label={isGenerating ? 'Stop' : 'Submit'}
      className={cn(className)}
      onClick={handleClick}
      size={size}
      type={isGenerating && onStop ? 'button' : 'submit'}
      variant={variant}
      {...props}
    >
      {children ?? icon}
    </InputGroupButton>
  );
}
