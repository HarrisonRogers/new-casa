import { useCallback, useState } from 'react';
import { convexQuery } from '@convex-dev/react-query';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '../../../../convex/_generated/api';
import type { Id } from '../../../../convex/_generated/dataModel';
import { DesignDetailsPage } from '@/features/my-designs/components/designDetailsPage';
import { DesignDetailsPending } from '@/features/my-designs/components/designDetailsPending';
import { useReadyDesign } from '../useReadyDesign';
import { useMarkRefinementSeen } from '../useMarkRefinementSeen';

export function DesignConversation({
  rootDesignId,
}: {
  rootDesignId: Id<'designs'>;
}) {
  const [selectedDesignId, setSelectedDesignId] = useState<Id<'designs'>>();
  const { data: originalDesign } = useQuery(
    convexQuery(api.designs.queries.getCurrentUserDesign.get, {
      designId: rootDesignId,
    }),
  );
  const { data, isPlaceholderData } = useQuery({
    ...convexQuery(api.designs.queries.getConversationDesign.get, {
      rootDesignId,
      selectedDesignId,
    }),
    placeholderData: keepPreviousData,
  });
  const followLatest = useCallback(() => setSelectedDesignId(undefined), []);
  const ready = useReadyDesign(data);
  useMarkRefinementSeen(
    !ready.isLoading &&
      !ready.imageError &&
      originalDesign &&
      ready.design?.imageUrl &&
      ready.design.rootDesignId
      ? ready.design._id
      : undefined,
  );
  if (ready.design === undefined || originalDesign === undefined)
    return <DesignDetailsPending />;
  return (
    <DesignDetailsPage
      design={ready.design}
      originalDesign={originalDesign}
      imageError={ready.imageError}
      onSelectVersion={setSelectedDesignId}
      onRefinementComplete={followLatest}
      isSelectingVersion={isPlaceholderData || ready.isLoading}
    />
  );
}
