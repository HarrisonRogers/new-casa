import '@tanstack/react-start/server-only';

import { gateway, generateText } from 'ai';

import { countryOptions } from '../../../../shared/countries';
import { designAiConfiguration } from '@/features/design-chat/ai/designAiConfiguration';
import { type TextRequestPacer } from '@/features/design-chat/rateLimit/createTextRequestPacer';
import {
  type DesignRequestContext,
  type RoomAnalysis,
} from '@/features/design-chat/schemas/designSchemas';

export type RetailerSearchResult = {
  title: string;
  url: string;
  snippet: string;
  date?: string;
  lastUpdated?: string;
};

const retailerDomainsByCountryCode = {
  NZ: [
    'ikea.com',
    'kmart.co.nz',
    'thewarehouse.co.nz',
    'briscoes.co.nz',
    'mightyape.co.nz',
    'mocka.co.nz',
  ],
  US: ['ikea.com', 'target.com', 'walmart.com', 'wayfair.com', 'amazon.com'],
  GB: [
    'ikea.com',
    'dunelm.com',
    'argos.co.uk',
    'johnlewis.com',
    'wayfair.co.uk',
  ],
  FR: [
    'ikea.com',
    'maisonsdumonde.com',
    'laredoute.fr',
    'leroymerlin.fr',
    'amazon.fr',
  ],
} as const;

const ikeaProductSiteByCountryCode = {
  NZ: 'ikea.com/nz/en/p/',
  US: 'ikea.com/us/en/p/',
  GB: 'ikea.com/gb/en/p/',
  FR: 'ikea.com/fr/fr/p/',
} as const;

export async function searchRetailerProducts({
  analysis,
  context,
  textRequestPacer,
  attempt,
  abortSignal,
}: {
  analysis: RoomAnalysis;
  context: DesignRequestContext;
  textRequestPacer: TextRequestPacer;
  attempt: number;
  abortSignal?: AbortSignal;
}) {
  const country = countryOptions.find(
    (option) => option.name === context.region,
  );
  const retailerDomains = country
    ? [...retailerDomainsByCountryCode[country.code]]
    : undefined;
  const ikeaProductSite = country
    ? ikeaProductSiteByCountryCode[country.code]
    : undefined;
  const categories = getSearchCategories(analysis);
  const heroPrice = {
    min: Math.max(1, Math.floor(context.budget * 0.2)),
    max: Math.max(2, Math.floor(context.budget * 0.7)),
  };
  const accentMaximum = Math.max(2, Math.floor(context.budget * 0.25));
  const queries = categories.map((category, index) => {
    const priceClause = isHeroCategory(category, index)
      ? `price between ${heroPrice.min} and ${heroPrice.max}`
      : `price under ${accentMaximum}`;

    return `${attempt === 1 && ikeaProductSite ? `site:${ikeaProductSite} ` : ''}${category} for ${formatRoomType(analysis.roomType)} ${context.styleName ?? 'interior design'} buy ${context.region} ${priceClause} direct retailer product page with exact price${attempt > 1 ? ' alternative local retailer option' : ''}`;
  });

  const searchAttempts = await Promise.allSettled(
    queries.map((query) =>
      textRequestPacer.run(() =>
        generateText({
          model: designAiConfiguration.productSearch.model,
          providerOptions: designAiConfiguration.productSearch.providerOptions,
          maxOutputTokens: 200,
          maxRetries: 0,
          tools: {
            retailer_search: gateway.tools.perplexitySearch({
              maxResults: 4,
              maxTokensPerPage: 768,
              maxTokens: 3_000,
              country: country?.code,
              searchDomainFilter: retailerDomains,
            }),
          },
          toolChoice: {
            type: 'tool',
            toolName: 'retailer_search',
          },
          prompt: `Call retailer_search exactly once using this exact query: ${JSON.stringify(query)}. Do not combine it with other queries or add date filters. Favour direct retailer product pages whose visible prices match the stated range.`,
          abortSignal,
        }),
      ),
    ),
  );
  const validResults: RetailerSearchResult[] = [];
  const failures: string[] = [];

  for (const [index, searchAttempt] of searchAttempts.entries()) {
    if (searchAttempt.status === 'rejected') {
      failures.push(formatSearchFailure(queries[index], searchAttempt.reason));
      continue;
    }

    const searchResult = searchAttempt.value.staticToolResults.find(
      (toolResult) => toolResult.toolName === 'retailer_search',
    );

    if (!searchResult) {
      failures.push(
        `${queries[index]}: the model did not execute retailer_search`,
      );
      continue;
    }

    const parsedResult = parseRetailerSearchOutput(searchResult.output);

    if (!parsedResult.success) {
      failures.push(`${queries[index]}: ${parsedResult.error}`);
      continue;
    }

    mergeUniqueResults(validResults, parsedResult.results);
  }

  if (validResults.length === 0) {
    throw new Error(
      `Retailer search failed for every product category. ${failures.join(' | ')}`,
    );
  }

  return validResults;
}

function parseRetailerSearchOutput(
  output: unknown,
):
  | { success: true; results: RetailerSearchResult[] }
  | { success: false; error: string } {
  if (!isRecord(output)) {
    return { success: false, error: 'the provider returned an empty response' };
  }

  if (typeof output.error === 'string') {
    const status =
      typeof output.statusCode === 'number'
        ? `, status ${output.statusCode}`
        : '';
    const message =
      typeof output.message === 'string' ? `: ${output.message}` : '';

    return {
      success: false,
      error: `${output.error}${status}${message}`,
    };
  }

  if (!Array.isArray(output.results)) {
    return {
      success: false,
      error: 'the provider response did not contain a results array',
    };
  }

  const results = output.results.flatMap((candidate) => {
    if (
      !isRecord(candidate) ||
      typeof candidate.title !== 'string' ||
      typeof candidate.url !== 'string' ||
      typeof candidate.snippet !== 'string'
    ) {
      return [];
    }

    try {
      if (new URL(candidate.url).protocol !== 'https:') return [];
    } catch {
      return [];
    }

    return [
      {
        title: candidate.title,
        url: candidate.url,
        snippet: candidate.snippet,
        date: typeof candidate.date === 'string' ? candidate.date : undefined,
        lastUpdated:
          typeof candidate.lastUpdated === 'string'
            ? candidate.lastUpdated
            : typeof candidate.last_updated === 'string'
              ? candidate.last_updated
              : undefined,
      },
    ];
  });

  return results.length > 0
    ? { success: true, results }
    : {
        success: false,
        error: 'the provider returned no valid HTTPS results',
      };
}

function mergeUniqueResults(
  results: RetailerSearchResult[],
  additions: RetailerSearchResult[],
) {
  const existingUrls = new Set(results.map((result) => result.url));

  for (const addition of additions) {
    if (existingUrls.has(addition.url)) continue;
    results.push(addition);
    existingUrls.add(addition.url);
  }
}

function formatSearchFailure(query: string, error: unknown) {
  return `${query}: ${error instanceof Error ? error.message : String(error)}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function getSearchCategories(analysis: RoomAnalysis) {
  const roomSpecificCategories = [
    ...analysis.suggestedProductCategories,
    ...analysis.functionalNeeds,
  ]
    .map((category) => category.trim())
    .filter(Boolean);

  return [...new Set(roomSpecificCategories)]
    .slice(0, 2)
    .concat([
      'functional furniture upgrade',
      'storage or organisation',
      'lighting',
      'soft furnishings or textiles',
      'decor or accessories',
    ])
    .filter(
      (category, index, allCategories) =>
        allCategories.indexOf(category) === index,
    )
    .slice(0, 5);
}

function isHeroCategory(category: string, index: number) {
  return (
    index < 2 || /furniture|sofa|bed|desk|table|wardrobe|seating/i.test(category)
  );
}

function formatRoomType(roomType: RoomAnalysis['roomType']) {
  return roomType.replace(/([A-Z])/g, ' $1').toLowerCase();
}
