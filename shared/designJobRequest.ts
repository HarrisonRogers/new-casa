import { requireBoundedText } from './boundedText';

export const maximumOriginalImageBytes = 12 * 1024 * 1024;

const minimumBudget = 100;
const maximumBudget = 100_000;

export function validateDesignJobRequest(args: {
  brief: string;
  budget: number;
  styleName?: string;
  customStyleId?: string;
}) {
  requireBoundedText(args.brief, 'design brief', 1, 4_000);

  if (args.customStyleId !== undefined) {
    requireBoundedText(args.customStyleId, 'custom style', 1, 100);
  }

  if (args.styleName !== undefined) {
    requireBoundedText(args.styleName, 'style name', 1, 100);
  }

  if (
    !Number.isFinite(args.budget) ||
    args.budget < minimumBudget ||
    args.budget > maximumBudget
  ) {
    throw new Error('The space budget is outside the supported range');
  }
}
