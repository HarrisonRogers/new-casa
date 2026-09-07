import {
  ArrowLeft,
  CalendarDays,
  Clapperboard,
  Download,
  MapPin,
  Palette,
  ReceiptText,
  WandSparkles,
} from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';

import type { DesignDetail } from '../../../../convex/designs/validators/design';
import { StylePreview } from '@/features/customStyles/components/stylePreview';
import { Button } from '@/components/ui/button';
import { ButtonLink } from '@/components/ui/link';
import { formatDate } from '@/lib/formatDate';
import { formatRegionalCurrency } from '@/lib/formatNumber';
import { getImageFileExtension } from '@/lib/imageFile';
import { DesignImageComparison } from './designImageComparison';
import { DesignActionsMenu } from './designActionsMenu';
import { DesignFeedback } from './designFeedback';
import { FlythroughViewer } from './flythroughViewer';

interface DesignDetailsPageProps {
  design: DesignDetail | null;
}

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

function DesignNotFound() {
  return (
    <main className="flex min-h-0 flex-1 items-center justify-center px-6 py-10">
      <div className="max-w-md text-center">
        <WandSparkles className="mx-auto size-9 text-muted-foreground" />
        <h1 className="mt-4 font-heading text-2xl font-semibold">
          Design not found
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          This design does not exist or is not available to your account.
        </p>
        <ButtonLink className="mt-6 rounded-full" to="/dashboard/my-designs">
          <ArrowLeft />
          Back to my designs
        </ButtonLink>
      </div>
    </main>
  );
}

export function DesignDetailsPage({ design }: DesignDetailsPageProps) {
  const navigate = useNavigate();

  if (!design) {
    return <DesignNotFound />;
  }

  const imageExtension = getImageFileExtension(design.imageMediaType);
  const estimateAvailable = design.estimatedTotal > 0;

  return (
    <main className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-[104rem] flex-col gap-7 px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ButtonLink
            className="rounded-full"
            size="sm"
            to="/dashboard/my-designs"
            variant="ghost"
          >
            <ArrowLeft />
            All designs
          </ButtonLink>
          <div className="flex flex-wrap items-center justify-end gap-2">
            {design.savedFlythrough?.videoUrl ? (
              <FlythroughViewer
                design={design}
                flythrough={design.savedFlythrough}
              />
            ) : null}
            {design.imageUrl ? (
              <>
                <ButtonLink
                  className="rounded-full"
                  search={{ design: design._id }}
                  to="/dashboard/room-flythroughs"
                  variant={
                    design.savedFlythrough?.videoUrl ? 'outline' : 'default'
                  }
                >
                  <Clapperboard />
                  Create flythrough
                </ButtonLink>
                <Button
                  className="rounded-full"
                  render={
                    <a
                      download={`${design.title}.${imageExtension}`}
                      href={design.imageUrl}
                    />
                  }
                  variant="outline"
                >
                  <Download />
                  Download design
                </Button>
              </>
            ) : null}
          </div>
        </div>

        <header className="max-w-4xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            {design.styleName ?? 'Personal design'}
          </p>
          <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
            {design.title}
          </h1>
        </header>

        <div className="grid min-w-0 items-start gap-x-6 gap-y-4 xl:grid-cols-[minmax(0,2fr)_minmax(18rem,0.8fr)]">
          <div className="grid min-w-0 gap-4">
            <DesignImageComparison
              actions={
                <DesignActionsMenu
                  designId={design._id}
                  designTitle={design.title}
                  onDeleted={() => {
                    void navigate({
                      to: '/dashboard/my-designs',
                      replace: true,
                    });
                  }}
                />
              }
              generatedImageUrl={design.imageUrl}
              imageAlt={design.imageAlt}
              originalImageUrl={design.originalImageUrl}
            />

            <p className="mt-3 max-w-4xl text-sm leading-7 text-muted-foreground sm:text-base">
              {design.summary}
            </p>

            <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
              <div className="flex items-center gap-2 text-primary">
                <WandSparkles className="size-4" />
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em]">
                  Your design brief
                </h2>
              </div>
              <p className="mt-3 text-sm leading-7 text-card-foreground">
                {design.concept}
              </p>
            </section>
          </div>

          <aside className="mt-2 min-w-0 space-y-5 xl:mt-0">
            <section className="rounded-2xl border border-primary/20 bg-primary/6 p-5 shadow-sm">
              <div className="flex items-center gap-2 text-primary">
                <ReceiptText className="size-4" />
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em]">
                  Estimated total
                </h2>
              </div>
              {estimateAvailable ? (
                <p className="mt-3 font-heading text-3xl font-semibold text-foreground">
                  {formatRegionalCurrency(
                    design.estimatedTotal,
                    design.currency,
                    { maximumFractionDigits: 0 },
                  )}
                </p>
              ) : (
                <p className="mt-3 font-heading text-xl font-semibold text-foreground">
                  Estimate unavailable
                </p>
              )}
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                {estimateAvailable
                  ? 'An AI estimate for recreating the visible design with typical products and materials in your shopping region. Retailer prices and availability can change.'
                  : 'This design was created before visual cost estimates were available.'}
              </p>
              {design.budget !== null ? (
                <div className="mt-4 border-t border-primary/15 pt-4 text-sm">
                  <span className="text-muted-foreground">Room budget</span>
                  <span className="float-right font-semibold text-foreground">
                    {formatRegionalCurrency(design.budget, design.currency, {
                      maximumFractionDigits: 0,
                    })}
                  </span>
                </div>
              ) : null}
            </section>

            <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <h2 className="font-heading text-lg font-semibold">
                Design details
              </h2>
              <dl className="mt-4 divide-y divide-border/70 text-sm">
                <DesignFact
                  icon={<Palette />}
                  label="Style"
                  value={design.styleName ?? 'Personal design'}
                />
                <DesignFact
                  icon={<MapPin />}
                  label="Shopping region"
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
          </aside>
        </div>
      </div>
    </main>
  );
}
