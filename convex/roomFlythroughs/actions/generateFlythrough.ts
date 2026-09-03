'use node';

import { experimental_generateVideo as generateVideo } from 'ai';
import type { Infer } from 'convex/values';
import { v } from 'convex/values';

import { internal } from '../../_generated/api';
import type { Id } from '../../_generated/dataModel';
import { internalAction } from '../../_generated/server';
import {
  getFlythroughModel,
  requireAiGatewayApiKey,
} from '../../designJobs/functions/designAiConfiguration';
import type {
  flythroughCameraPathValidator,
  flythroughVideoMediaTypeValidator,
} from '../../schema/roomFlythroughs';

const maximumGeneratedVideoBytes = 100 * 1024 * 1024;
const failureMessage =
  'We could not create this flythrough. Your room design is still safe, so you can try again.';

type FlythroughCameraPath = Infer<typeof flythroughCameraPathValidator>;
type FlythroughVideoMediaType = Infer<typeof flythroughVideoMediaTypeValidator>;

function getCameraDirection(cameraPath: FlythroughCameraPath) {
  switch (cameraPath) {
    case 'glideForward':
      return 'The camera makes a slow, stabilized dolly forward into the center of the room at natural eye level.';
    case 'revealLeft':
      return 'The camera glides slowly forward while gently tracking left, creating restrained, realistic parallax and revealing slightly more of the left side of the room.';
    case 'revealRight':
      return 'The camera glides slowly forward while gently tracking right, creating restrained, realistic parallax and revealing slightly more of the right side of the room.';
  }
}

function requireSupportedVideoMediaType(
  mediaType: string,
): FlythroughVideoMediaType {
  if (
    mediaType !== 'video/mp4' &&
    mediaType !== 'video/webm' &&
    mediaType !== 'video/quicktime'
  ) {
    throw new Error('The generated video format is not supported');
  }

  return mediaType;
}

export const generate = internalAction({
  args: {
    flythroughId: v.id('roomFlythroughs'),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    let videoStorageId: Id<'_storage'> | undefined;

    try {
      const input = await ctx.runQuery(
        internal.roomFlythroughs.queries.getGenerationInput.get,
        args,
      );

      if (!input || input.status !== 'running') {
        return null;
      }

      if (!input.imageUrl) {
        throw new Error('The room design image is no longer available');
      }

      requireAiGatewayApiKey();

      const prompt = `Create one continuous, photorealistic interior-design flythrough from the supplied room image.

Camera move:
${getCameraDirection(input.cameraPath)}

The supplied image is the exact first frame and the immutable source of truth. Reconstruct only the small amount of depth needed for convincing camera parallax.

Hard continuity requirements:
- Preserve the exact room geometry, dimensions, walls, ceiling, floor, doors, windows, built-ins, lighting direction, and exposure.
- Preserve every visible furniture and decor item exactly: same identity, shape, material, color, scale, and placement for the full shot.
- Do not add, remove, replace, restyle, morph, or animate any object.
- Keep straight architectural lines stable. Avoid warping, stretching, shimmering, texture drift, and sudden perspective changes.
- No people, pets, text, captions, logos, cuts, transitions, or audio.
- Use a stabilized gimbal feel, subtle natural parallax, a slow pace, and a single take suitable for an interior-design showcase.

Duration: ${input.duration} seconds. Landscape 16:9 composition.`;
      const result = await generateVideo({
        model: getFlythroughModel(),
        prompt: {
          image: input.imageUrl,
          text: prompt,
        },
        aspectRatio: '16:9',
        resolution: '1280x720',
        duration: input.duration,
        fps: 24,
        generateAudio: false,
        providerOptions: {
          alibaba: {
            audio: false,
            shotType: 'single',
            watermark: false,
          },
        },
        poll: {
          intervalMs: 5_000,
          timeoutMs: 540_000,
        },
        maxRetries: 0,
      });
      const videoMediaType = requireSupportedVideoMediaType(
        result.video.mediaType,
      );
      const videoBytes = result.video.uint8Array;

      if (
        videoBytes.byteLength === 0 ||
        videoBytes.byteLength > maximumGeneratedVideoBytes
      ) {
        throw new Error('The generated flythrough file was invalid');
      }

      const videoBuffer = new ArrayBuffer(videoBytes.byteLength);
      new Uint8Array(videoBuffer).set(videoBytes);
      videoStorageId = await ctx.storage.store(
        new Blob([videoBuffer], { type: videoMediaType }),
      );

      await ctx.runMutation(
        internal.roomFlythroughs.mutations.finishFlythrough.finish,
        {
          flythroughId: args.flythroughId,
          result: {
            kind: 'success',
            videoStorageId,
            videoMediaType,
          },
        },
      );
    } catch (error) {
      console.error('Room flythrough generation failed', error);
      await ctx.runMutation(
        internal.roomFlythroughs.mutations.finishFlythrough.finish,
        {
          flythroughId: args.flythroughId,
          result: videoStorageId
            ? {
                kind: 'failed',
                errorMessage: failureMessage,
                videoStorageId,
              }
            : {
                kind: 'failed',
                errorMessage: failureMessage,
              },
        },
      );
    }

    return null;
  },
});
