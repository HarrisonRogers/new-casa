import { type Product } from '@/features/design-chat/schemas/designSchemas';

const minimumBudgetUsageRatio = 0.85;
const preferredBudgetUsageRatio = 0.95;
export const minimumDesignProductCount = 4;
export const minimumDesignCategoryCount = 2;
export const minimumDesignProductReferenceCount = 2;

export function getBudgetUsageTargets(budget: number) {
  return {
    minimum: roundCurrencyAmount(budget * minimumBudgetUsageRatio),
    preferred: roundCurrencyAmount(budget * preferredBudgetUsageRatio),
  };
}

export function requireCompleteProductSet({
  products,
  budget,
  stage,
}: {
  products: Product[];
  budget: number;
  stage: string;
}) {
  const estimatedTotal = roundCurrencyAmount(
    products.reduce((total, product) => total + product.price, 0),
  );
  const minimumTotal = getBudgetUsageTargets(budget).minimum;
  const uniqueCategories = new Set(
    products.map((product) => product.category.trim().toLowerCase()),
  );

  if (products.length < minimumDesignProductCount) {
    throw new Error(
      `${stage} produced only ${products.length} verified products; at least ${minimumDesignProductCount} are required before planning or rendering.`,
    );
  }

  if (uniqueCategories.size < minimumDesignCategoryCount) {
    throw new Error(
      `${stage} covered only ${uniqueCategories.size} distinct product categories; at least ${minimumDesignCategoryCount} are required for a complete room redesign.`,
    );
  }

  if (estimatedTotal < minimumTotal) {
    console.warn(
      `${stage} used ${estimatedTotal} of the ${budget} budget; ${minimumTotal} is the usual 85% target.`,
    );
  }

  return { estimatedTotal, minimumTotal };
}

function roundCurrencyAmount(amount: number) {
  return Number(amount.toFixed(2));
}
