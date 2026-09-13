import { useEffect } from 'react';
import { useMutation } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import type { Id } from '../../../convex/_generated/dataModel';

/** A loaded result is only seen while its conversation is visible in the tab. */
export function useMarkRefinementSeen(designId: Id<'designs'> | undefined) {
  const markSeen = useMutation(api.designs.mutations.markRefinementSeen.mark);
  useEffect(() => {
    if (!designId) return;
    let submitted = false;
    const markVisible = () => {
      if (document.visibilityState !== 'visible' || submitted) return;
      submitted = true;
      void markSeen({ designId }).catch(() => {
        submitted = false;
      });
    };
    markVisible();
    document.addEventListener('visibilitychange', markVisible);
    window.addEventListener('focus', markVisible);
    return () => {
      document.removeEventListener('visibilitychange', markVisible);
      window.removeEventListener('focus', markVisible);
    };
  }, [designId, markSeen]);
}
