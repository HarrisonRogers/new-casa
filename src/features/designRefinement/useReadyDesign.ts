import { useEffect, useState } from 'react';
import type { DesignDetail } from '../../../convex/designs/validators/design';

/** Keep the current image and metadata together until the next image is ready.
 * Cancelling the effect prevents a slower, older selection from winning a race. */
export function useReadyDesign(candidate: DesignDetail | null | undefined) {
  const [loaded, setLoaded] = useState<{
    design: DesignDetail;
    url: string | null;
    failed: boolean;
  }>();
  const hasLoadedCandidate = Boolean(
    candidate &&
    loaded?.design._id === candidate._id &&
    loaded.url === candidate.imageUrl,
  );
  useEffect(() => {
    // Reactive metadata updates don't require loading the same image again.
    if (!candidate || hasLoadedCandidate) return;
    let cancelled = false;
    const finish = (failed: boolean) => {
      if (!cancelled)
        setLoaded({
          design: failed ? { ...candidate, imageUrl: null } : candidate,
          url: candidate.imageUrl,
          failed,
        });
    };
    if (!candidate.imageUrl) {
      finish(false);
      return;
    }
    const image = new Image();
    image.onload = () => finish(false);
    image.onerror = () => finish(true);
    image.src = candidate.imageUrl;
    return () => {
      cancelled = true;
      image.onload = null;
      image.onerror = null;
    };
  }, [candidate, hasLoadedCandidate]);

  if (!candidate || !loaded || !hasLoadedCandidate) {
    return {
      // Show the initial design's metadata while its image loads. When selecting
      // another iteration, keep the previous image and metadata together.
      design: candidate === null ? null : (loaded?.design ?? candidate),
      isLoading: candidate !== null,
      imageError: undefined,
    };
  }
  return {
    design: loaded.failed ? { ...candidate, imageUrl: null } : candidate,
    isLoading: false,
    imageError: loaded.failed
      ? 'This version’s image could not be loaded. You can select another version.'
      : undefined,
  };
}
