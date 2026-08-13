import { v } from 'convex/values';

import { internalMutation } from '../../_generated/server';
import {
  designJobStepValidator,
  designPlanValidator,
  persistedRenderValidator,
  productSearchResultValidator,
  productVerificationResultValidator,
  roomAnalysisValidator,
} from '../../schema/designJobs';

const updateArgsValidator = v.union(
  v.object({
    kind: v.literal('progress'),
    designJobId: v.id('designJobs'),
    currentStep: designJobStepValidator,
    progressLabel: v.string(),
  }),
  v.object({
    kind: v.literal('analysis'),
    designJobId: v.id('designJobs'),
    analysis: roomAnalysisValidator,
  }),
  v.object({
    kind: v.literal('productSearch'),
    designJobId: v.id('designJobs'),
    productSearch: productSearchResultValidator,
  }),
  v.object({
    kind: v.literal('verifiedProducts'),
    designJobId: v.id('designJobs'),
    verifiedProducts: productVerificationResultValidator,
  }),
  v.object({
    kind: v.literal('plan'),
    designJobId: v.id('designJobs'),
    plan: designPlanValidator,
  }),
  v.object({
    kind: v.literal('render'),
    designJobId: v.id('designJobs'),
    render: persistedRenderValidator,
  }),
);

export const update = internalMutation({
  args: { update: updateArgsValidator },
  returns: v.null(),
  handler: async (ctx, args) => {
    const updatePayload = args.update;
    const job = await ctx.db.get('designJobs', updatePayload.designJobId);

    if (!job) {
      throw new Error('The design job was not found');
    }

    if (job.status !== 'queued' && job.status !== 'running') {
      throw new Error(`The design job is ${job.status}`);
    }

    const now = Date.now();

    switch (updatePayload.kind) {
      case 'progress':
        await ctx.db.patch(job._id, {
          status: 'running',
          currentStep: updatePayload.currentStep,
          progressLabel: updatePayload.progressLabel,
          startedAt: job.startedAt ?? now,
          updatedAt: now,
        });
        break;
      case 'analysis':
        await ctx.db.patch(job._id, {
          analysis: updatePayload.analysis,
          updatedAt: now,
        });
        break;
      case 'productSearch':
        await ctx.db.patch(job._id, {
          productSearch: updatePayload.productSearch,
          updatedAt: now,
        });
        break;
      case 'verifiedProducts':
        await ctx.db.patch(job._id, {
          verifiedProducts: updatePayload.verifiedProducts,
          updatedAt: now,
        });
        break;
      case 'plan':
        await ctx.db.patch(job._id, {
          plan: updatePayload.plan,
          updatedAt: now,
        });
        break;
      case 'render':
        await ctx.db.patch(job._id, {
          render: updatePayload.render,
          updatedAt: now,
        });
        break;
    }

    return null;
  },
});
