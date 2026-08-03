import '@tanstack/react-start/server-only';

import { setTimeout as wait } from 'node:timers/promises';

// Three request starts per minute leaves headroom under the 200k TPM limit.
const textRequestIntervalMs = 20_000;

export type WaitForTextRequest = () => Promise<void>;

export function createTextRequestPacer(
  abortSignal?: AbortSignal,
): WaitForTextRequest {
  let nextRequestStartAt = 0;

  return async () => {
    abortSignal?.throwIfAborted();
    const waitMs = Math.max(0, nextRequestStartAt - Date.now());

    if (waitMs > 0) {
      await wait(waitMs, undefined, { signal: abortSignal });
    }

    nextRequestStartAt = Date.now() + textRequestIntervalMs;
  };
}
