import { convexQuery } from '@convex-dev/react-query';
import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute, useSearch } from '@tanstack/react-router';
import { z } from 'zod';

import { api } from '../../../../convex/_generated/api';
import { RoomFlythroughsPage } from '@/features/roomFlythroughs/components/roomFlythroughsPage';
import { RoomFlythroughsPending } from '@/features/roomFlythroughs/components/roomFlythroughsPending';

const roomFlythroughsSearchSchema = z.object({
  design: z.string().optional(),
});

const designsQuery = convexQuery(
  api.designs.queries.listCurrentUserDesigns.list,
  {},
);
const flythroughsQuery = convexQuery(
  api.roomFlythroughs.queries.listCurrentUserFlythroughs.list,
  {},
);

function RoomFlythroughs() {
  const { design } = useSearch({
    from: '/_authenticated/dashboard/room-flythroughs',
  });
  const { data: designs } = useSuspenseQuery(designsQuery);
  const { data: flythroughs } = useSuspenseQuery(flythroughsQuery);

  return (
    <RoomFlythroughsPage
      designs={designs}
      flythroughs={flythroughs}
      initialDesignId={design}
    />
  );
}

export const Route = createFileRoute(
  '/_authenticated/dashboard/room-flythroughs',
)({
  validateSearch: roomFlythroughsSearchSchema,
  pendingMs: 0,
  pendingMinMs: 300,
  pendingComponent: RoomFlythroughsPending,
  component: RoomFlythroughs,
});
