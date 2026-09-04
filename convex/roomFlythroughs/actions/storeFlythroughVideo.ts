'use node';

import { experimental_getVideoStatus as getVideoStatus } from 'ai';
import type { GetVideoStatusResult } from 'ai';
import { v } from 'convex/values';
import { z } from 'zod';

import { internal } from '../../_generated/api';
import { internalAction } from '../../_generated/server';
import { requireAiGatewayApiKey } from '../../designJobs/functions/designAiConfiguration';
import { downloadFlythroughVideo } from '../functions/downloadFlythroughVideo';

type VideoData = Extract<
  GetVideoStatusResult,
  { status: 'completed' }
>['videos'][number];

/**
 * Downloads an existing render in Node and records its Convex storage ID.
 * Uses the original Gateway operation when needed; never generates a new video.
 */
export const store = internalAction({
  args: {
    flythroughId: v.id('roomFlythroughs'),
    video: v.optional(
      v.object({
        type: v.literal('url'),
        url: v.string(),
        mediaType: v.string(),
      }),
    ),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const input = await ctx.runQuery(
      internal.roomFlythroughs.queries.getGenerationInput.get,
      { flythroughId: args.flythroughId },
    );

    if (!input || input.status !== 'running') {
      return null;
    }
    if (input.videoStorageId && input.videoMediaType) {
      // Recording the storage ID already schedules finalization.
      return null;
    }

    let video: VideoData | undefined = args.video;
    if (!video) {
      // Inline results can exceed Convex's action-argument limit. Retrieve
      // them in Node using the same saved job, without submitting a generation.
      if (!input.gatewayOperationJson) {
        throw new Error('The original Gateway operation is unavailable');
      }
      requireAiGatewayApiKey();
      const result = await getVideoStatus(input.gatewayModel, {
        operation: z.json().parse(JSON.parse(input.gatewayOperationJson)),
        abortSignal: AbortSignal.timeout(60_000),
        maxRetries: 0,
      });
      if (result.status !== 'completed') {
        throw new Error('The existing Gateway video is not available to save');
      }
      video = result.videos.at(0);
    }
    if (!video) {
      throw new Error('The completed Gateway job did not contain a video');
    }

    const { blob, mediaType } = await downloadFlythroughVideo(video);
    const videoStorageId = await ctx.storage.store(blob);
    await ctx.runMutation(
      internal.roomFlythroughs.mutations.saveFlythroughVideo.save,
      {
        flythroughId: args.flythroughId,
        videoStorageId,
        videoMediaType: mediaType,
      },
    );
    return null;
  },
});
