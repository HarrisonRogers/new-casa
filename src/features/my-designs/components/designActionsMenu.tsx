import { useState } from 'react';
import { useMutation } from 'convex/react';
import {
  Ellipsis,
  Globe2,
  LoaderCircle,
  LockKeyhole,
  LockKeyholeOpen,
  Trash2,
} from 'lucide-react';
import { DropdownMenu } from 'radix-ui';

import { api } from '../../../../convex/_generated/api';
import type { Id } from '../../../../convex/_generated/dataModel';
import { buttonVariants } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { cn } from '@/lib/utils';
import { DesignDeleteDialog } from './designDeleteDialog';

type DesignActionsMenuProps = {
  className?: string;
  designId: Id<'designs'>;
  designTitle: string;
  isPublic: boolean;
  onDeleted?: () => void;
};

export function DesignActionsMenu({
  className,
  designId,
  designTitle,
  isPublic,
  onDeleted,
}: DesignActionsMenuProps) {
  const setDesignVisibility = useMutation(
    api.designs.mutations.setDesignVisibility.setPublic,
  );
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isUpdatingVisibility, setIsUpdatingVisibility] = useState(false);

  async function handleVisibilityChange() {
    const nextIsPublic = !isPublic;
    setIsUpdatingVisibility(true);

    try {
      await setDesignVisibility({
        designId,
        public: nextIsPublic,
      });
      toast.add({
        id: `design-visibility-${designId}`,
        title: nextIsPublic ? 'Design is public' : 'Design is private',
        description: nextIsPublic
          ? `${designTitle} can now appear in public design experiences.`
          : `${designTitle} is now only visible to you.`,
        type: 'success',
      });
    } catch {
      toast.add({
        id: `design-visibility-error-${designId}`,
        title: 'Visibility was not changed',
        description: 'Please try again.',
        type: 'error',
      });
    } finally {
      setIsUpdatingVisibility(false);
    }
  }

  const visibilityLabel = isPublic ? 'Make private' : 'Make public';

  return (
    <div
      className={cn('relative flex items-center gap-2', className)}
      onClick={(event) => event.stopPropagation()}
      onPointerDown={(event) => event.stopPropagation()}
    >
      <span
        aria-label={isPublic ? 'Public design' : 'Private design'}
        className={cn(
          'inline-flex size-8 items-center justify-center rounded-full border shadow-md backdrop-blur-sm',
          isPublic
            ? 'border-primary/35 bg-primary/90 text-primary-foreground'
            : 'border-white/40 bg-background/90 text-foreground',
        )}
        title={isPublic ? 'Public design' : 'Private design'}
      >
        {isPublic ? (
          <LockKeyholeOpen aria-hidden="true" className="size-3.5" />
        ) : (
          <LockKeyhole aria-hidden="true" className="size-3.5" />
        )}
      </span>

      <DropdownMenu.Root>
        <DropdownMenu.Trigger
          aria-label={`Open settings for ${designTitle}`}
          className={cn(
            buttonVariants({ variant: 'outline', size: 'icon' }),
            'rounded-full border-white/40 bg-background/90 shadow-md backdrop-blur-sm hover:bg-background',
          )}
          title={`Settings for ${designTitle}`}
        >
          <Ellipsis aria-hidden="true" className="size-5" />
        </DropdownMenu.Trigger>

        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="end"
            className="z-50 min-w-60 overflow-hidden rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg data-[side=bottom]:animate-in data-[side=bottom]:fade-in-0 data-[side=bottom]:slide-in-from-top-1 data-[side=top]:animate-in data-[side=top]:fade-in-0 data-[side=top]:slide-in-from-bottom-1"
            sideOffset={6}
          >
            <DropdownMenu.Label className="px-2.5 py-1.5 text-xs font-semibold text-muted-foreground">
              Design settings
            </DropdownMenu.Label>

            <DropdownMenu.Item
              className="flex cursor-default select-none items-start gap-2.5 rounded-lg px-2.5 py-2 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50"
              disabled={isUpdatingVisibility}
              onSelect={() => void handleVisibilityChange()}
            >
              {isUpdatingVisibility ? (
                <LoaderCircle
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 animate-spin"
                />
              ) : isPublic ? (
                <LockKeyhole
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
              ) : (
                <Globe2 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              )}
              <span className="flex flex-col gap-0.5">
                <span className="font-medium">{visibilityLabel}</span>
                <span className="text-xs leading-4 text-muted-foreground">
                  {isPublic
                    ? 'Only you will be able to see it.'
                    : 'Allow it to appear publicly.'}
                </span>
              </span>
            </DropdownMenu.Item>

            <DropdownMenu.Separator className="my-1 h-px bg-border" />

            <DropdownMenu.Item
              className="flex cursor-default select-none items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-destructive outline-none transition-colors focus:bg-destructive/10 focus:text-destructive"
              onSelect={() => setIsDeleteDialogOpen(true)}
            >
              <Trash2 aria-hidden="true" className="size-4 shrink-0" />
              Delete design
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      <DesignDeleteDialog
        designId={designId}
        designTitle={designTitle}
        open={isDeleteDialogOpen}
        showTrigger={false}
        onDeleted={onDeleted}
        onOpenChange={setIsDeleteDialogOpen}
      />
    </div>
  );
}
