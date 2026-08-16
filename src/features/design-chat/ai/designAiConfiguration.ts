import '@tanstack/react-start/server-only';

type GatewayTaskConfiguration = {
  model: string;
  providerOptions: {
    gateway: {
      models: string[];
    };
  };
};

const configuredModel = (environmentName: string, defaultModel: string) =>
  process.env[environmentName]?.trim() || defaultModel;

const configuredFallbacks = (
  environmentName: string,
  defaultModels: string[],
) => {
  const configuredModels = process.env[environmentName]
    ?.split(',')
    .map((model) => model.trim())
    .filter(Boolean);

  return configuredModels?.length ? configuredModels : defaultModels;
};

const gatewayTask = (
  modelEnvironmentName: string,
  defaultModel: string,
  fallbackEnvironmentName: string,
  defaultFallbackModels: string[],
): GatewayTaskConfiguration => ({
  model: configuredModel(modelEnvironmentName, defaultModel),
  providerOptions: {
    gateway: {
      models: configuredFallbacks(
        fallbackEnvironmentName,
        defaultFallbackModels,
      ),
    },
  },
});

export const designAiConfiguration = {
  coordinator: gatewayTask(
    'AI_GATEWAY_COORDINATOR_MODEL',
    'anthropic/claude-sonnet-5',
    'AI_GATEWAY_COORDINATOR_FALLBACK_MODELS',
    ['google/gemini-3.7-flash'],
  ),
  roomAnalysis: gatewayTask(
    'AI_GATEWAY_ROOM_ANALYSIS_MODEL',
    'google/gemini-3.7-flash',
    'AI_GATEWAY_ROOM_ANALYSIS_FALLBACK_MODELS',
    ['anthropic/claude-sonnet-5'],
  ),
  productSearch: gatewayTask(
    'AI_GATEWAY_PRODUCT_SEARCH_MODEL',
    'perplexity/sonar-pro',
    'AI_GATEWAY_PRODUCT_SEARCH_FALLBACK_MODELS',
    ['perplexity/sonar'],
  ),
  productExtraction: gatewayTask(
    'AI_GATEWAY_PRODUCT_EXTRACTION_MODEL',
    'google/gemini-3.7-flash',
    'AI_GATEWAY_PRODUCT_EXTRACTION_FALLBACK_MODELS',
    ['anthropic/claude-sonnet-5'],
  ),
  productVerification: gatewayTask(
    'AI_GATEWAY_PRODUCT_VERIFICATION_MODEL',
    'perplexity/sonar-pro',
    'AI_GATEWAY_PRODUCT_VERIFICATION_FALLBACK_MODELS',
    ['perplexity/sonar'],
  ),
  productVerificationExtraction: gatewayTask(
    'AI_GATEWAY_PRODUCT_VERIFICATION_EXTRACTION_MODEL',
    'google/gemini-3.7-flash',
    'AI_GATEWAY_PRODUCT_VERIFICATION_EXTRACTION_FALLBACK_MODELS',
    ['anthropic/claude-sonnet-5'],
  ),
  roomPlanning: gatewayTask(
    'AI_GATEWAY_ROOM_PLANNING_MODEL',
    'anthropic/claude-sonnet-5',
    'AI_GATEWAY_ROOM_PLANNING_FALLBACK_MODELS',
    ['google/gemini-3.7-flash'],
  ),
  roomRenderingModel: configuredModel(
    'AI_GATEWAY_ROOM_RENDERING_MODEL',
    'openai/gpt-image-2',
  ),
} as const;
