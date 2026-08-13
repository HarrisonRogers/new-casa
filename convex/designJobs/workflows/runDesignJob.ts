import { v } from 'convex/values';

import { internal } from '../../_generated/api';
import { workflow } from '../../workflow';

const progressSteps = {
  analyzingRoom: 'Looking closely at your room and its constraints…',
  searchingProducts: 'Searching current affordable retailer listings…',
  verifyingProducts: 'Checking product prices, availability, and details…',
  planningDesign: 'Planning the verified products into your room…',
  renderingRoom: 'Generating your redesigned room…',
  savingDesign: 'Saving the finished design…',
} as const;

export const run = workflow
  .define({
    args: { designJobId: v.id('designJobs') },
    returns: v.null(),
  })
  .handler(async (step, args): Promise<null> => {
    const updateProgress = async (currentStep: keyof typeof progressSteps) => {
      await step.runMutation(
        internal.designJobs.functions.updateDesignJob.update,
        {
          update: {
            kind: 'progress',
            designJobId: args.designJobId,
            currentStep,
            progressLabel: progressSteps[currentStep],
          },
        },
      );
    };

    await updateProgress('analyzingRoom');
    await step.runAction(internal.designJobs.actions.analyzeRoom.run, args, {
      retry: true,
    });
    await updateProgress('searchingProducts');
    await step.runAction(internal.designJobs.actions.searchProducts.run, args, {
      retry: true,
    });
    await updateProgress('verifyingProducts');
    await step.runAction(internal.designJobs.actions.verifyProducts.run, args, {
      retry: true,
    });
    await updateProgress('planningDesign');
    await step.runAction(internal.designJobs.actions.createPlan.run, args, {
      retry: true,
    });
    await updateProgress('renderingRoom');
    await step.runAction(internal.designJobs.actions.renderRoom.run, args, {
      retry: true,
    });
    await updateProgress('savingDesign');
    await step.runMutation(
      internal.designJobs.functions.completeDesignJob.complete,
      args,
    );
    return null;
  });
