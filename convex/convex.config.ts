import workflow from '@convex-dev/workflow/convex.config.js';
import { defineApp } from 'convex/server';
import { v } from 'convex/values';

const app = defineApp({
  env: {
    AI_GATEWAY_API_KEY: v.optional(v.string()),
    AI_GATEWAY_COORDINATOR_MODEL: v.optional(v.string()),
    AI_GATEWAY_COORDINATOR_FALLBACK_MODELS: v.optional(v.string()),
    AI_GATEWAY_ROOM_RENDERING_MODEL: v.optional(v.string()),
  },
});

app.use(workflow);

export default app;
