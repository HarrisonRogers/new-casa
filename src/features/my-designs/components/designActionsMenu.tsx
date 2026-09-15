import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Clapperboard, Download, Ellipsis, Trash2 } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';

import type { Id } from '../../../../convex/_generated/dataModel';
import { buttonVariants } from '@/components/ui/button';
import { getImageFileExtension } from '@/lib/imageFile';
import { cn } from '@/lib/utils';
import { DesignDeleteDialog } from './designDeleteDialog';

type DesignActionsMenuProps = {
  className?: string;
  designId: Id<'designs'>;
  designTitle: string;
  imageUrl: string | null;
  imageMediaType?: Parameters<typeof getImageFileExtension>[0];
  onDeleted?: () => void;
};

export function DesignActionsMenu({
  className,
  designId,
  designTitle,
  imageUrl,
  imageMediaType,
  onDeleted,
}: DesignActionsMenuProps) {
  const navigate = useNavigate();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  return (
    <div
      className={cn('relative flex items-center gap-2', className)}
      onClick={(event) => event.stopPropagation()}
      onPointerDown={(event) => event.stopPropagation()}
    >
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
              asChild
              disabled={!imageUrl}
              className="flex cursor-default select-none items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50"
            >
              <a
                download={
                  imageMediaType
                    ? `${designTitle}.${getImageFileExtension(imageMediaType)}`
                    : designTitle
                }
                href={imageUrl ?? undefined}
              >
                <Download aria-hidden="true" className="size-4 shrink-0" />
                Download design
              </a>
            </DropdownMenu.Item>

            <DropdownMenu.Item
              className="flex cursor-default select-none items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium outline-none transition-colors focus:bg-accent focus:text-accent-foreground"
              onSelect={() => {
                void navigate({
                  to: '/dashboard/room-flythroughs',
                  search: { design: designId },
                });
              }}
            >
              <Clapperboard aria-hidden="true" className="size-4 shrink-0" />
              Create flythrough
            </DropdownMenu.Item>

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
