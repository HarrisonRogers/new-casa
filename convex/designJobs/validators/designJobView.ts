import type { Infer } from 'convex/values';
import { v } from 'convex/values';

import { customStyleReferenceFields } from '../../schema/customStyles';
import {
  designJobFailureCodeValidator,
  designJobStatusValidator,
} from '../../schema/designJobs';
import { imageMediaTypeValidator } from '../../schema/shared';

export const designJobViewValidator = v.object({
  _id: v.id('designJobs'),
  conversationId: v.id('designJobs'),
  ...customStyleReferenceFields,
  _creationTime: v.number(),
  status: designJobStatusValidator,
  failureCode: v.optional(designJobFailureCodeValidator),
  errorMessage: v.optional(v.string()),
  originalImageUrl: v.union(v.string(), v.null()),
  design: v.union(
    v.null(),
    v.object({
      _id: v.id('designs'),
      title: v.string(),
      summary: v.string(),
      imageUrl: v.union(v.string(), v.null()),
      imageMediaType: imageMediaTypeValidator,
      imageAlt: v.string(),
    }),
  ),
});

export type DesignJobView = Infer<typeof designJobViewValidator>;
