import { z } from 'zod';

export const spacePhotoValidationReasonSchema = z.enum([
  'valid',
  'notDesignSpace',
  'insufficientRoomView',
  'imageQualityTooLow',
  'notSingleRoomPhoto',
]);
export type SpacePhotoValidationReason = z.infer<
  typeof spacePhotoValidationReasonSchema
>;

export function getSpacePhotoValidationError(
  reason: SpacePhotoValidationReason,
) {
  switch (reason) {
    case 'notDesignSpace':
      return 'Choose a photo of an indoor or outdoor space you want to redesign.';
    case 'insufficientRoomView':
      return 'Show more of the space so we can understand its layout.';
    case 'imageQualityTooLow':
      return 'Choose a brighter, sharper photo where the space is easy to see.';
    case 'notSingleRoomPhoto':
      return 'Choose one space photo rather than a collage, screenshot, drawing or floor plan.';
    case 'valid':
      return 'Choose a clear photo of the space you want to redesign.';
  }
}
