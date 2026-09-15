import { z } from 'zod';
import { designCategorySchema } from '../../../../shared/designCategory';
import { convexQuery } from '@convex-dev/react-query';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import {
  createFileRoute,
  useSearch,
  useNavigate,
} from '@tanstack/react-router';

import { api } from '../../../../convex/_generated/api';
import { MyDesignsPage } from '@/features/my-designs/components/myDesignsPage';
import { MyDesignsPending } from '@/features/my-designs/components/myDesignsPending';

const flythroughsQuery = queryOptions(
  convexQuery(api.roomFlythroughs.queries.listCurrentUserFlythroughs.list, {}),
);

function MyDesigns() {
  const { category } = useSearch({
    from: '/_authenticated/dashboard/my-designs',
  });
  const navigate = useNavigate({ from: '/dashboard/my-designs' });
  const { data: flythroughs } = useSuspenseQuery(flythroughsQuery);

  return (
    <MyDesignsPage
      flythroughs={flythroughs}
      category={category}
      onCategoryChange={(nextCategory) =>
        void navigate({
          search: { category: nextCategory },
          replace: true,
          resetScroll: false,
        })
      }
    />
  );
}

export const Route = createFileRoute('/_authenticated/dashboard/my-designs')({
  validateSearch: z.object({
    category: designCategorySchema.optional().catch(undefined),
  }),
  pendingMs: 0,
  pendingMinMs: 0,
  pendingComponent: MyDesignsPending,
  component: MyDesigns,
});
