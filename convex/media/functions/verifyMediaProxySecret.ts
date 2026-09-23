/** Compare fixed-size hashes so mismatches don't reveal matching secret prefixes. */
export async function verifyMediaProxySecret(
  expected: string,
  received: string | null,
) {
  if (!received || received.length > 512) return false;
  const encoder = new TextEncoder();
  const hashes = await Promise.all(
    [expected, received].map((value) =>
      crypto.subtle.digest('SHA-256', encoder.encode(value)),
    ),
  );
  const left = new Uint8Array(hashes[0]);
  const right = new Uint8Array(hashes[1]);
  let difference = 0;
  for (let index = 0; index < left.length; index++) {
    difference |= left[index] ^ right[index];
  }
  return difference === 0;
}
