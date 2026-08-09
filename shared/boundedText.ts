export function boundedText(value: string, maximumLength: number) {
  const normalized = value.trim();

  if (!normalized) {
    throw new Error('A completed design contains an empty required value.');
  }

  return normalized.slice(0, maximumLength);
}

export function requireBoundedText(
  value: string,
  label: string,
  minimumLength: number,
  maximumLength: number,
) {
  const length = value.trim().length;

  if (length < minimumLength || length > maximumLength) {
    throw new Error(`The ${label} is not within the allowed length`);
  }
}
