import type { ChangeFlexibility } from '../../../shared/changeFlexibility';
import type { Doc } from '../../_generated/dataModel';

/** Read old refinement snapshots only as a compatibility fallback. All new jobs
 * write the top-level field so later edits inherit the source design's scope. */
export function getDesignJobChangeFlexibility(
  job: Pick<Doc<'designJobs'>, 'changeFlexibility' | 'refinement'> | null,
  fallback: ChangeFlexibility = 'styling-only',
): ChangeFlexibility {
  return (
    job?.changeFlexibility ?? job?.refinement?.changeFlexibility ?? fallback
  );
}
