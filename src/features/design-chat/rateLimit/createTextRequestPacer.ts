import '@tanstack/react-start/server-only';

import { setTimeout as wait } from 'node:timers/promises';
import { APICallError } from 'ai';

const textRequestIntervalMs = 20_000;
const retryBufferMs = 500;
const maxAttempts = 3;

export type TextRequestPacer = {
  wait: () => Promise<void>;
  run: <TResult>(request: () => Promise<TResult>) => Promise<TResult>;
};

export function createTextRequestPacer(
  abortSignal?: AbortSignal,
): TextRequestPacer {
  let nextRequestStartAt = 0;

  const waitForNextRequest = async () => {
    abortSignal?.throwIfAborted();
    const waitMs = Math.max(0, nextRequestStartAt - Date.now());

    if (waitMs > 0) {
      await wait(waitMs, undefined, { signal: abortSignal });
    }

    nextRequestStartAt = Date.now() + textRequestIntervalMs;
  };

  const run: TextRequestPacer['run'] = async (request) => {
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      await waitForNextRequest();

      try {
        return await request();
      } catch (error) {
        const retryDelayMs = getRateLimitDelayMs(error);

        if (retryDelayMs === undefined || attempt === maxAttempts) {
          throw error;
        }

        nextRequestStartAt = Math.max(
          nextRequestStartAt,
          Date.now() + retryDelayMs + retryBufferMs,
        );
      }
    }

    throw new Error('The text request retry loop ended unexpectedly.');
  };

  return { wait: waitForNextRequest, run };
}

function getRateLimitDelayMs(error: unknown) {
  if (!APICallError.isInstance(error) || error.statusCode !== 429) {
    return undefined;
  }

  const headers = error.responseHeaders ?? {};
  let headerWait: string | undefined;

  if (headers['retry-after-ms']) {
    headerWait = `${headers['retry-after-ms']}ms`;
  } else if (headers['retry-after']) {
    headerWait = `${headers['retry-after']}s`;
  } else {
    headerWait =
      headers['x-ratelimit-reset-project-tokens'] ??
      headers['x-ratelimit-reset-tokens'];
  }

  const headerDelay = parseDurationMs(headerWait);
  const messageMatch = error.message.match(
    /try again in\s+(\d+(?:\.\d+)?)\s*(ms|s)/i,
  );

  if (headerDelay !== undefined) {
    return headerDelay;
  }

  if (!messageMatch) {
    return undefined;
  }

  const multiplier = messageMatch[2].toLowerCase() === 'ms' ? 1 : 1000;
  return Number(messageMatch[1]) * multiplier;
}

function parseDurationMs(value?: string) {
  if (!value) {
    return undefined;
  }

  const units = { ms: 1, s: 1000, m: 60_000 } as const;
  const parts = [...value.matchAll(/(\d+(?:\.\d+)?)(ms|s|m)/g)];

  return parts.length === 0
    ? undefined
    : parts.reduce(
        (total, [, amount, unit]) =>
          total + Number(amount) * units[unit as keyof typeof units],
        0,
      );
}
