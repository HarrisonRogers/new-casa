import { internal } from '../../_generated/api';
import type { ActionCtx } from '../../_generated/server';
import { GenerationPausedError } from './generationPolicy';

/** Read current deployment configuration before every paid call rather than
 * relying on the environment captured when a long-running action started. */
export async function requireGenerationEnabledForAction(
  ctx: ActionCtx,
): Promise<void> {
  const enabled: boolean = await ctx.runQuery(
    internal.generation.queries.isGenerationEnabled.get,
    {},
  );
  if (!enabled) throw new GenerationPausedError();
}
