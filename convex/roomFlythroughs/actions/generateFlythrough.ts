import {
  experimental_getVideoStatus as getVideoStatus,
  experimental_startVideo as startVideo,
} from 'ai';
import { v } from 'convex/values';
import { z } from 'zod';

import { internal } from '../../_generated/api';
import { internalAction } from '../../_generated/server';
import {
  GenerationPausedError,
  generationPausedMessage,
} from '../../generation/functions/generationPolicy';
import { requireGenerationEnabledForAction } from '../../generation/functions/requireGenerationEnabledForAction';
import { requireAiGatewayApiKey } from '../../designJobs/functions/designAiConfiguration';
import { buildFlythroughPrompt } from '../functions/buildFlythroughPrompt';

/**
 * Runs one Gateway step: submit a new render or check the saved operation.
 * Sends completed videos to storage and never automatically retries a failed step.
 */
export const generate = internalAction({
  args: {
    flythroughId: v.id('roomFlythroughs'),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const input = await ctx.runQuery(
      internal.roomFlythroughs.queries.getGenerationInput.get,
      args,
    );

    if (!input || input.status !== 'running') {
      return null;
    }

    try {
      if (input.videoStorageId && input.videoMediaType) {
        await ctx.runMutation(
          internal.roomFlythroughs.mutations.finishFlythrough.finish,
          {
            ...args,
            result: {
              kind: 'success',
              videoStorageId: input.videoStorageId,
              videoMediaType: input.videoMediaType,
            },
          },
        );
        return null;
      }

      requireAiGatewayApiKey();

      if (input.gatewayOperationJson === null) {
        // Manual saving recovery is never allowed to submit a paid generation,
        // even if its saved operation disappears or is missing unexpectedly.
        if (input.isSavingRetry) {
          throw new Error(
            'Cannot retry saving without the original Gateway operation',
          );
        }
        if (!input.imageUrl) {
          await ctx.runMutation(
            internal.roomFlythroughs.mutations.finishFlythrough.finish,
            {
              ...args,
              result: {
                kind: 'failed',
                errorMessage: 'The space design image is no longer available.',
              },
            },
          );
          return null;
        }

        await requireGenerationEnabledForAction(ctx);
        const result = await startVideo({
          model: input.gatewayModel,
          prompt: {
            image: input.imageUrl,
            text: buildFlythroughPrompt(input),
          },
          aspectRatio: '16:9',
          resolution: '1280x720',
          duration: input.duration,
          fps: 24,
          generateAudio: false,
          providerOptions: {
            alibaba: { audio: false, shotType: 'single', watermark: false },
          },
          // Defensive deduplication for this job; automatic retries are disabled.
          headers: { 'idempotency-key': `flythrough-${args.flythroughId}` },
          abortSignal: AbortSignal.timeout(60_000),
          maxRetries: 0,
        });

        await ctx.runMutation(
          internal.roomFlythroughs.mutations.saveGatewayOperation.save,
          {
            ...args,
            gatewayModel: input.gatewayModel,
            gatewayOperationJson: JSON.stringify(result.operation),
          },
        );
        return null;
      }

      const result = await getVideoStatus(input.gatewayModel, {
        operation: z.json().parse(JSON.parse(input.gatewayOperationJson)),
        abortSignal: AbortSignal.timeout(60_000),
        maxRetries: 0,
      });

      if (result.status === 'pending') {
        return null;
      }

      if (result.status === 'error') {
        console.error('Gateway flythrough generation failed', {
          flythroughId: args.flythroughId,
          error: result.error,
        });
        await ctx.runMutation(
          internal.roomFlythroughs.mutations.finishFlythrough.finish,
          {
            ...args,
            result: {
              kind: 'failed',
              errorMessage:
                'The video provider could not create this flythrough. Please try again.',
              gatewayGenerationFailed: true,
            },
          },
        );
        return null;
      }

      const video = result.videos.at(0);
      if (!video) {
        throw new Error('The completed Gateway job did not contain a video');
      }

      // Only the file transfer needs Node's larger memory allowance. Keep
      // submission and repeated status checks in the cheaper Convex runtime.
      await ctx.runAction(
        internal.roomFlythroughs.actions.storeFlythroughVideo.store,
        {
          ...args,
          // Pass URL metadata, never the video bytes across the action boundary.
          video: video.type === 'url' ? video : undefined,
        },
      );
    } catch (error) {
      if (error instanceof GenerationPausedError) {
        await ctx.runMutation(
          internal.roomFlythroughs.mutations.finishFlythrough.finish,
          {
            ...args,
            result: { kind: 'failed', errorMessage: generationPausedMessage },
          },
        );
        return null;
      }
      console.error('Flythrough step failed; automatic retries are disabled', {
        flythroughId: args.flythroughId,
        stage: input.gatewayOperationJson === null ? 'start' : 'retrieve',
        error,
      });
      // The scheduled monitor marks this job failed without repeating the step.
      throw error;
    }

    return null;
  },
});
