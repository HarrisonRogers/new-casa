import { type ReactNode } from 'react';
import {
  CheckCircle2,
  DoorOpen,
  Lightbulb,
  Ruler,
  ShieldCheck,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { type RoomAnalysis } from '@/features/design-chat/schemas/designSchemas';

export function RoomAnalysisCard({ analysis }: { analysis: RoomAnalysis }) {
  return (
    <div className="space-y-5 rounded-2xl border bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold">Room understanding</p>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
            {analysis.summary}
          </p>
        </div>
        <Badge variant="outline" className="rounded-full capitalize">
          {analysis.overallConfidence} confidence
        </Badge>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <AnalysisList
          icon={<DoorOpen />}
          title="Fixed features"
          items={analysis.fixedFeatures}
        />
        <AnalysisList
          icon={<ShieldCheck />}
          title="Design constraints"
          items={analysis.constraints}
        />
        <AnalysisList
          icon={<CheckCircle2 />}
          title="Keep in the room"
          items={analysis.itemsToKeep}
        />
        <AnalysisList
          icon={<Lightbulb />}
          title="Lighting"
          items={[analysis.lighting]}
        />
      </div>

      {analysis.estimatedDimensions.length > 0 ? (
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold">
            <Ruler className="size-4 text-primary" />
            Visual dimension estimates
          </div>
          <div className="flex flex-wrap gap-2">
            {analysis.estimatedDimensions.map((dimension) => (
              <div
                key={`${dimension.area}-${dimension.measurement}`}
                className="rounded-xl border bg-muted/30 px-3 py-2"
              >
                <p className="text-xs font-medium">{dimension.area}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {dimension.measurement} · {dimension.confidence} confidence
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function AnalysisList({
  icon,
  title,
  items,
}: {
  icon: ReactNode;
  title: string;
  items: string[];
}) {
  return (
    <div className="rounded-xl bg-muted/35 p-3">
      <div className="mb-2 flex items-center gap-2 text-xs font-semibold">
        <span className="text-primary [&_svg]:size-4">{icon}</span>
        {title}
      </div>
      {items.length > 0 ? (
        <ul className="space-y-1.5 text-xs leading-5 text-muted-foreground">
          {items.map((item, index) => (
            <li key={`${title}-${index}`} className="flex gap-2">
              <span className="mt-2 size-1 shrink-0 rounded-full bg-primary/70" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-muted-foreground">
          Nothing confidently identified.
        </p>
      )}
    </div>
  );
}
