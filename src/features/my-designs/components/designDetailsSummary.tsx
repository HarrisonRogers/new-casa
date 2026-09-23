import {
  designCategoryLabels,
  getDesignCategory,
} from '../../../../shared/designCategory';
import { CalendarDays, MapPin, Palette, ReceiptText } from 'lucide-react';
import type { DesignDetail } from '../../../../convex/designs/validators/design';
import { StylePreview } from '@/features/customStyles/components/stylePreview';
import { formatDate } from '@/lib/formatDate';
import { formatRegionalCurrency } from '@/lib/formatNumber';
import { DesignFeedback } from './designFeedback';

interface DesignFactProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

function DesignFact({ icon, label, value }: DesignFactProps) {
  return (
    <div className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
      <div className="text-muted-foreground [&_svg]:size-4">{icon}</div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="ml-auto text-right font-medium text-card-foreground">
        {value}
      </dd>
    </div>
  );
}

export function DesignDetailsSummary({ design }: { design: DesignDetail }) {
  const { estimatedTotal } = design;
  const estimateAvailable = estimatedTotal !== undefined && estimatedTotal > 0;
  return (
    <>
      {!design.rootDesignId && (
        <section className="rounded-2xl border border-primary/20 bg-primary/6 p-5 shadow-sm">
          <div className="flex items-center gap-2 text-primary-text">
            <ReceiptText className="size-4" />
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em]">
              Estimated total
            </h2>
          </div>
          {estimateAvailable ? (
            <p className="mt-3 font-heading text-3xl font-semibold text-foreground">
              {formatRegionalCurrency(estimatedTotal, design.currency, {
                maximumFractionDigits: 0,
              })}
            </p>
          ) : (
            <p className="mt-3 font-heading text-xl font-semibold text-foreground">
              Estimate unavailable
            </p>
          )}
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            {estimateAvailable
              ? 'An indicative AI estimate for recreating the visible changes in your region. Actual costs can vary.'
              : 'This design was created before visual cost estimates were available.'}
          </p>
          {design.budget !== null ? (
            <div className="mt-4 border-t border-primary/15 pt-4 text-sm">
              <span className="text-muted-foreground">Space budget</span>
              <span className="float-right font-semibold text-foreground">
                {formatRegionalCurrency(design.budget, design.currency, {
                  maximumFractionDigits: 0,
                })}
              </span>
            </div>
          ) : null}
        </section>
      )}

      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
        <h2 className="font-heading text-lg font-semibold">Design details</h2>
        <dl className="mt-4 divide-y divide-border/70 text-sm">
          <DesignFact
            icon={<MapPin />}
            label="Space"
            value={designCategoryLabels[getDesignCategory(design.category)]}
          />
          <DesignFact
            icon={<Palette />}
            label="Style"
            value={design.styleName ?? 'Personal design'}
          />
          <DesignFact
            icon={<MapPin />}
            label="Region"
            value={`${design.region} (${design.currency})`}
          />
          <DesignFact
            icon={<CalendarDays />}
            label="Created"
            value={formatDate(design._creationTime, 'long')}
          />
          <DesignFact
            icon={<CalendarDays />}
            label="Last updated"
            value={formatDate(design.updatedAt, 'long')}
          />
        </dl>
      </section>

      {design.styleSnapshot && (
        <details className="rounded-2xl border bg-card p-5">
          <summary className="cursor-pointer font-medium">
            Saved style · revision {design.styleSnapshot.revision}
          </summary>
          <div className="mt-4 space-y-3">
            <StylePreview style={design.styleSnapshot} />
            <p className="whitespace-pre-wrap text-sm">
              {design.styleSnapshot.prompt}
            </p>
          </div>
        </details>
      )}
      <DesignFeedback />
    </>
  );
}
