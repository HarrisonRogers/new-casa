export class MediaRequestError extends Error {
  constructor(public readonly status: number) {
    super('Media request failed');
  }
}
