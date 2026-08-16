const minimumBudgetUsageRatio = 0.85;
const preferredBudgetUsageRatio = 0.95;

export function getBudgetUsageTargets(budget: number) {
  return {
    minimum: roundCurrencyAmount(budget * minimumBudgetUsageRatio),
    preferred: roundCurrencyAmount(budget * preferredBudgetUsageRatio),
  };
}

function roundCurrencyAmount(amount: number) {
  return Number(amount.toFixed(2));
}
