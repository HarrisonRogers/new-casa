import rateLimiter from '@convex-dev/rate-limiter/convex.config';
import { defineApp } from 'convex/server';
import { v } from 'convex/values';

const app = defineApp({
  env: {
    AI_GENERATION_ENABLED: v.optional(v.string()),
    MEDIA_PROXY_SECRET: v.optional(v.string()),
    AI_GATEWAY_API_KEY: v.optional(v.string()),
    AI_GATEWAY_COORDINATOR_MODEL: v.optional(v.string()),
    AI_GATEWAY_COORDINATOR_FALLBACK_MODELS: v.optional(v.string()),
    AI_GATEWAY_ROOM_VALIDATION_MODEL: v.optional(v.string()),
    AI_GATEWAY_ROOM_VALIDATION_FALLBACK_MODELS: v.optional(v.string()),
    AI_GATEWAY_ROOM_RENDERING_MODEL: v.optional(v.string()),
    AI_GATEWAY_FLYTHROUGH_MODEL: v.optional(v.string()),
  },
});

app.use(rateLimiter);

export default app;
