import { type ActionCtx } from '../../_generated/server';
import { internal } from '../../_generated/api';
import { type Doc, type Id } from '../../_generated/dataModel';
import { type DesignRequestContext } from '../../../src/features/design-chat/schemas/designSchemas';

export type DesignJobActionContext = {
  job: Doc<'designJobs'>;
  roomImage: Doc<'roomImages'>;
  roomImageUrl: string;
};

export async function loadDesignJobActionContext(
  ctx: ActionCtx,
  designJobId: Id<'designJobs'>,
): Promise<DesignJobActionContext> {
  return await ctx.runQuery(
    internal.designJobs.functions.loadDesignJobContext.load,
    { designJobId },
  );
}

export async function createDesignRequestContext(
  actionContext: DesignJobActionContext,
  includeImageData: boolean,
): Promise<DesignRequestContext> {
  const { job, roomImage, roomImageUrl } = actionContext;

  return {
    roomImageUrl: includeImageData
      ? await downloadRoomImageAsDataUrl(roomImageUrl, roomImage.mediaType)
      : roomImageUrl,
    roomImageMediaType: roomImage.mediaType,
    brief: job.brief,
    region: job.region,
    budget: job.budget,
    styleName: job.styleName ?? null,
  };
}

async function downloadRoomImageAsDataUrl(
  roomImageUrl: string,
  mediaType: Doc<'roomImages'>['mediaType'],
) {
  const response = await fetch(roomImageUrl);

  if (!response.ok) {
    throw new Error('The stored room image could not be loaded');
  }

  const bytes = Buffer.from(await response.arrayBuffer());
  return `data:${mediaType};base64,${bytes.toString('base64')}`;
}
