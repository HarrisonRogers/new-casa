import { useRef } from 'react';
import type { CustomStyleContent } from '../../../../shared/customStyle';
import {
  Dialog,
  DialogDescription,
  DialogPopup,
  DialogTitle,
} from '@/components/animate-ui/components/base/dialog';
import { Button } from '@/components/ui/button';
import { StylePreview } from './stylePreview';

export function StyleDetailsDialog({
  style,
  open,
  onOpenChange,
  onUse,
}: {
  style: CustomStyleContent;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUse: () => void;
}) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPopup
        initialFocus={titleRef}
        className="block max-h-[90svh] overflow-y-auto rounded-2xl p-5 sm:max-w-2xl sm:p-8"
      >
        <div className="mb-5 space-y-2 pr-6">
          <DialogTitle
            ref={titleRef}
            tabIndex={-1}
            className="break-words font-heading text-2xl font-semibold outline-none"
          >
            {style.name}
          </DialogTitle>
          <DialogDescription>
            Explore the colours, materials and mood behind this style.
          </DialogDescription>
        </div>
        <StylePreview style={style} />
        <section className="mt-5 space-y-3" aria-label="Design prompt">
          <h3 className="font-heading text-lg font-semibold">Design prompt</h3>
          <p className="whitespace-pre-wrap break-words rounded-xl border bg-muted/20 p-4 text-sm leading-7">
            {style.prompt}
          </p>
        </section>
        <div className="mt-6 flex justify-end">
          <Button type="button" onClick={onUse}>
            Use this style
          </Button>
        </div>
      </DialogPopup>
    </Dialog>
  );
}
