import { X } from 'lucide-react';
import type { DesignDetail } from '../../../../convex/designs/validators/design';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/animate-ui/components/radix/sheet';
import { useIsMobile } from '@/hooks/useMobile';
import type { DesignRefinementEditor } from '../useDesignRefinement';
import { RefinementForm } from './refinementForm';

export function RefinementPanel({
  design,
  editor,
}: {
  design: DesignDetail;
  editor: DesignRefinementEditor;
}) {
  const isMobile = useIsMobile();
  const description = 'Refine this version of your space with a few changes.';
  if (isMobile)
    return (
      <Sheet open={editor.isOpen} onOpenChange={editor.setIsOpen}>
        <SheetContent
          side="bottom"
          className="h-auto max-h-[85dvh] overflow-y-auto rounded-t-3xl pb-[max(1.5rem,env(safe-area-inset-bottom))]"
        >
          <SheetHeader className="px-5 pt-6">
            <SheetTitle>Edit style</SheetTitle>
            <SheetDescription className="sr-only">
              {description}
            </SheetDescription>
          </SheetHeader>
          <div className="px-5">
            <RefinementForm design={design} editor={editor} />
          </div>
        </SheetContent>
      </Sheet>
    );
  if (!editor.isOpen) return null;
  return (
    <section
      className="rounded-2xl border border-primary/20 bg-card p-5 shadow-sm sm:p-6"
      aria-labelledby="refinement-heading"
    >
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h2
            id="refinement-heading"
            className="font-heading text-xl font-semibold"
          >
            Edit style
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground sr-only">
            {description}
          </p>
        </div>
        <Button
          size="icon-sm"
          variant="ghost"
          className="shrink-0 rounded-full"
          aria-label="Close style editor"
          onClick={() => editor.setIsOpen(false)}
        >
          <X />
        </Button>
      </div>
      <RefinementForm design={design} editor={editor} />
    </section>
  );
}
