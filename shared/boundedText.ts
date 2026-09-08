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
