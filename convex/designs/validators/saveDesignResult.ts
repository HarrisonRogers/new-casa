import { v, type Infer } from 'convex/values';

import {
  countryValidator,
  imageMediaTypeValidator,
} from '../../schema/shared';

export const saveDesignResultArgsValidator = v.object({
  title: v.string(),
  concept: v.string(),
  summary: v.string(),
  region: countryValidator,
  styleName: v.optional(v.string()),
  finalImageStorageId: v.id('_storage'),
  finalImageMediaType: imageMediaTypeValidator,
  imageAlt: v.string(),
  warnings: v.array(v.string()),
  saveKey: v.string(),
});

export type SaveDesignResultArgs = Infer<typeof saveDesignResultArgsValidator>;
