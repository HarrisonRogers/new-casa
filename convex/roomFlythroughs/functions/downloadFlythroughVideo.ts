'use node';

import { createDownload } from 'ai';
import type { GetVideoStatusResult } from 'ai';
import type { Infer } from 'convex/values';

import type { flythroughVideoMediaTypeValidator } from '../../schema/roomFlythroughs';

type VideoData = Extract<
  GetVideoStatusResult,
  { status: 'completed' }
>['videos'][number];
type VideoMediaType = Infer<typeof flythroughVideoMediaTypeValidator>;

const maximumVideoBytes = 100 * 1024 * 1024;
const download = createDownload({ maxBytes: maximumVideoBytes });

/** Normalizes the media type and rejects formats the flythrough player cannot use. */
function supportedMediaType(mediaType: string): VideoMediaType {
  const normalized = mediaType.split(';')[0].trim().toLowerCase();
  if (
    normalized !== 'video/mp4' &&
    normalized !== 'video/webm' &&
    normalized !== 'video/quicktime'
  ) {
    throw new Error('The generated video format is not supported');
  }
  return normalized;
}

/**
 * Downloads or decodes the rendered video, validates its size and media type,
 * and returns a Blob ready for Convex storage.
 */
export async function downloadFlythroughVideo(video: VideoData) {
  let bytes: Uint8Array;
  let downloadedMediaType: string | undefined;

  switch (video.type) {
    case 'url': {
      const result = await download({
        url: new URL(video.url),
        abortSignal: AbortSignal.timeout(120_000),
      });
      bytes = result.data;
      downloadedMediaType = result.mediaType;
      break;
    }
    case 'base64':
      if (video.data.length > Math.ceil(maximumVideoBytes / 3) * 4) {
        throw new Error('The generated flythrough file was too large');
      }
      bytes = Buffer.from(video.data, 'base64');
      break;
    case 'binary':
      bytes = video.data;
      break;
  }

  if (bytes.byteLength === 0 || bytes.byteLength > maximumVideoBytes) {
    throw new Error('The generated flythrough file was invalid');
  }

  const mediaType = supportedMediaType(
    [video.mediaType, downloadedMediaType].find(
      (type) =>
        type && type.split(';')[0].trim() !== 'application/octet-stream',
    ) ?? 'video/mp4',
  );
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);

  return { blob: new Blob([buffer], { type: mediaType }), mediaType };
}
