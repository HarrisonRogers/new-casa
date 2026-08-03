import { LayoutTemplate, Palette, Pin } from 'lucide-react';

import { type DesignPlan } from '@/features/design-chat/schemas/designSchemas';

export function DesignPlanCard({ plan }: { plan: DesignPlan }) {
  return (
    <div className="rounded-2xl border bg-card p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <LayoutTemplate className="size-4" />
        </div>
        <div>
          <p className="text-sm font-semibold">Design plan</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {plan.concept}
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="rounded-xl bg-muted/35 p-3">
          <p className="flex items-center gap-2 text-xs font-semibold">
            <Pin className="size-3.5 text-primary" />
            Layout changes
          </p>
          <ul className="mt-2 space-y-1.5 text-xs leading-5 text-muted-foreground">
            {plan.layoutChanges.map((change, index) => (
              <li key={`${index}-${change}`}>{change}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl bg-muted/35 p-3">
          <p className="flex items-center gap-2 text-xs font-semibold">
            <Palette className="size-3.5 text-primary" />
            Palette
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {plan.palette.map((colour) => (
              <span
                key={colour}
                className="rounded-full border bg-background px-2.5 py-1 text-[11px] text-muted-foreground"
              >
                {colour}
              </span>
            ))}
          </div>
        </div>
      </div>

      {plan.productPlacements.length > 0 ? (
        <div className="mt-3 rounded-xl border p-3">
          <p className="text-xs font-semibold">Product placements</p>
          <ul className="mt-2 space-y-2 text-xs leading-5 text-muted-foreground">
            {plan.productPlacements.map((placement) => (
              <li key={`${placement.productId}-${placement.placement}`}>
                <span className="font-medium text-foreground">
                  {placement.productId}
                </span>{' '}
                — {placement.placement}. {placement.purpose}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
