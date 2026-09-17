import { env } from '../../_generated/server';

const configuredModel = (value: string | undefined, fallback: string) =>
  value?.trim() || fallback;

export function requireAiGatewayApiKey() {
  if (!env.AI_GATEWAY_API_KEY?.trim()) {
    throw new Error(
      'AI_GATEWAY_API_KEY is missing from the Convex deployment environment.',
    );
  }
}

export function getCoordinatorConfiguration() {
  const configuredFallbacks = env.AI_GATEWAY_COORDINATOR_FALLBACK_MODELS?.split(
    ',',
  )
    .map((model) => model.trim())
    .filter(Boolean);

  return {
    model: configuredModel(
      env.AI_GATEWAY_COORDINATOR_MODEL,
      'openai/gpt-5.6-luna',
    ),
    providerOptions: {
      gateway: {
        models: configuredFallbacks?.length
          ? configuredFallbacks
          : ['google/gemini-3.1-flash-lite'],
      },
    },
  };
}

export function getRoomValidationConfiguration() {
  const configuredFallbacks =
    env.AI_GATEWAY_ROOM_VALIDATION_FALLBACK_MODELS?.split(',')
      .map((model) => model.trim())
      .filter(Boolean);

  return {
    model: configuredModel(
      env.AI_GATEWAY_ROOM_VALIDATION_MODEL,
      'openai/gpt-5.6-luna',
    ),
    providerOptions: {
      gateway: {
        models: configuredFallbacks?.length
          ? configuredFallbacks
          : ['openai/gpt-5-mini'],
      },
    },
  };
}

export function getRoomRenderingModel() {
  return configuredModel(
    env.AI_GATEWAY_ROOM_RENDERING_MODEL,
    'openai/gpt-image-2',
  );
}

export function getFlythroughModel() {
  return configuredModel(
    env.AI_GATEWAY_FLYTHROUGH_MODEL,
    'alibaba/wan-v2.6-i2v-flash',
  );
}
