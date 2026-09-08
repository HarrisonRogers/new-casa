/** Bound an awaited request even when a lost connection leaves its promise pending.
 * The underlying operation may finish later; callers must make writes idempotent. */
export async function withTimeout<T>(
  request: Promise<T>,
  milliseconds: number,
  message: string,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      request,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(message)), milliseconds);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}
