import { v } from 'convex/values';

import { internal } from '../_generated/api';
import { type Id } from '../_generated/dataModel';
import { designWorkflowManager } from './workflowManager';

export const generateDesign = designWorkflowManager
  .define({
    args: {
      designJobId: v.id('designJobs'),
    },
    returns: v.id('designs'),
  })
  .handler(async (step, args): Promise<Id<'designs'>> => {
    await step.runMutation(
      internal.designJobs.mutations.setDesignJobProgress.set,
      {
        designJobId: args.designJobId,
        progress: 'planning',
      },
      { name: 'mark-design-planning' },
    );
    await step.runAction(
      internal.designJobs.actions.generateProjectMetadata.generate,
      { designJobId: args.designJobId },
      {
        name: 'generate-project-metadata',
        retry: {
          maxAttempts: 3,
          initialBackoffMs: 1_000,
          base: 2,
        },
      },
    );
    await step.runMutation(
      internal.designJobs.mutations.setDesignJobProgress.set,
      {
        designJobId: args.designJobId,
        progress: 'rendering',
      },
      { name: 'mark-design-rendering' },
    );
    await step.runAction(
      internal.designJobs.actions.renderRoomImage.generate,
      { designJobId: args.designJobId },
      {
        name: 'render-room-image',
        retry: {
          maxAttempts: 2,
          initialBackoffMs: 2_000,
          base: 2,
        },
      },
    );
    await step.runMutation(
      internal.designJobs.mutations.setDesignJobProgress.set,
      {
        designJobId: args.designJobId,
        progress: 'saving',
      },
      { name: 'mark-design-saving' },
    );

    return await step.runMutation(
      internal.designJobs.mutations.saveCompletedDesign.save,
      { designJobId: args.designJobId },
      { name: 'save-completed-design' },
    );
  });
