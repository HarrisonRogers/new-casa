import { ConvexError } from 'convex/values';
import { env } from '../../_generated/server';

export const generationPausedMessage =
  'AI generation is temporarily paused. Your saved designs are still available. Please try again later.';

export class GenerationPausedError extends ConvexError<string> {
  constructor() {
    super(generationPausedMessage);
  }
}

/** Only an explicit server-side opt-in permits new AI spend. */
export function isGenerationEnabled(): boolean {
  return env.AI_GENERATION_ENABLED === 'true';
}

export function requireGenerationEnabled() {
  if (!isGenerationEnabled()) throw new GenerationPausedError();
}
