import { v } from 'convex/values';
import { internalQuery } from '../../_generated/server';
import { isGenerationEnabled } from '../functions/generationPolicy';

export const get = internalQuery({
  args: {},
  returns: v.boolean(),
  handler: () => isGenerationEnabled(),
});
