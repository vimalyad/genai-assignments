// Deterministic business logic. All arithmetic happens here, never in the LLM.
import { CURRENCY, expenses, monthlyBudget } from "./data.js";

const normalize = (text) => text.trim().toLowerCase();

export function getTotalExpenses(list = expenses) {
  const total = list.reduce((sum, e) => sum + e.amount, 0);
  return { total, currency: CURRENCY };
}

export function getCategoryExpenses(category, list = expenses) {
  const wanted = normalize(category);
  const items = list.filter((e) => e.category === wanted);
  if (items.length === 0) {
    return {
      found: false,
      category: wanted,
      message: "No expenses recorded for this category.",
      knownCategories: [...new Set(list.map((e) => e.category))],
    };
  }
  const total = items.reduce((sum, e) => sum + e.amount, 0);
  return { found: true, category: wanted, total, transactions: items.length, currency: CURRENCY };
}

// Groups amounts by category (sums amounts, not record counts), highest first.
export function getExpenseBreakdown(list = expenses) {
  const totals = {};
  for (const e of list) {
    totals[e.category] = (totals[e.category] ?? 0) + e.amount;
  }
  const breakdown = Object.entries(totals)
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total);

  const top = breakdown[0]?.total;
  const highest = breakdown.filter((b) => b.total === top).map((b) => b.category);
  return { breakdown, highestCategories: highest, currency: CURRENCY };
}

// Optional proposedAmount: checks whether an extra purchase fits the remaining budget.
export function getBudgetStatus(proposedAmount, list = expenses, budget = monthlyBudget) {
  const { total } = getTotalExpenses(list);
  const remaining = budget - total;
  const status = { budget, totalSpent: total, remaining, overBudget: remaining < 0, currency: CURRENCY };

  if (proposedAmount !== undefined) {
    const after = remaining - proposedAmount;
    status.proposedAmount = proposedAmount;
    status.remainingAfterPurchase = after;
    status.fitsInBudget = after >= 0;
    status.exceedsBudgetBy = after < 0 ? -after : 0;
  }
  return status;
}

// Bonus: adds an expense to the in-memory list (mutates on purpose).
export function addExpense(category, amount, list = expenses) {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("amount must be a positive finite number");
  }
  const id = list.reduce((max, e) => Math.max(max, e.id), 0) + 1;
  const expense = { id, category: normalize(category), amount };
  list.push(expense);
  return expense;
}
