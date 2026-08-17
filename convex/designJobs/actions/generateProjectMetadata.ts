'use node';

import { generateText, Output } from 'ai';
import { v } from 'convex/values';
import { z } from 'zod';

import { internal } from '../../_generated/api';
import { internalAction } from '../../_generated/server';
import {
  getCoordinatorConfiguration,
  requireAiGatewayApiKey,
} from '../functions/designAiConfiguration';

const projectMetadataSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .describe(
      'A distinctive 3–7 word project title derived from the design brief, not copied from it.',
    ),
  summary: z
    .string()
    .trim()
    .min(1)
    .max(600)
    .describe(
      'A concise 1–2 sentence summary that paraphrases the intended room transformation.',
    ),
});

export const generate = internalAction({
  args: {
    designJobId: v.id('designJobs'),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const input = await ctx.runQuery(
      internal.designJobs.queries.getGenerationInput.get,
      args,
    );

    if (input.projectMetadata) {
      return null;
    }

    requireAiGatewayApiKey();
    const configuration = getCoordinatorConfiguration();
    const result = await generateText({
      model: configuration.model,
      providerOptions: configuration.providerOptions,
      maxOutputTokens: 500,
      output: Output.object({
        schema: projectMetadataSchema,
        name: 'designProjectMetadata',
      }),
      prompt: `Create saved-project metadata for this interior design request.

Design brief:
${input.brief}

Requirements:
- The title must be 3–7 words, specific to this project, and suitable for a saved design card.
- Do not copy the brief or use a generic title such as "Room Redesign".
- The summary must be 1–2 concise sentences that paraphrase the desired look, mood, and practical priorities.
- Do not invent room details or products.`,
    });

    await ctx.runMutation(
      internal.designJobs.mutations.recordProjectMetadata.record,
      {
        designJobId: args.designJobId,
        title: result.output.title,
        summary: result.output.summary,
      },
    );

    return null;
  },
});
