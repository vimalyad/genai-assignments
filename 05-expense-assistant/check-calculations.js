// Verifies the business functions against the reference table (no AI).
// Run: node 05-expense-assistant/check-calculations.js
import assert from "node:assert/strict";
import {
  addExpense, getBudgetStatus, getCategoryExpenses, getExpenseBreakdown, getTotalExpenses,
} from "./expenses.js";

assert.equal(getTotalExpenses().total, 13500);
assert.equal(getCategoryExpenses("food").total, 2200);
assert.equal(getCategoryExpenses("  Travel ").total, 1800);
assert.equal(getCategoryExpenses("shopping").total, 5500);
assert.equal(getCategoryExpenses("entertainment").total, 2200);
assert.equal(getCategoryExpenses("utilities").total, 1800);
assert.equal(getCategoryExpenses("rent").found, false);
assert.deepEqual(getExpenseBreakdown().highestCategories, ["shopping"]);
assert.equal(getBudgetStatus().remaining, 6500);
assert.equal(getBudgetStatus(8000).exceedsBudgetBy, 1500);
assert.equal(getBudgetStatus(6500).fitsInBudget, true);

// Edge cases on separate lists so the starter data is not touched.
assert.equal(getTotalExpenses([]).total, 0);
assert.deepEqual(getExpenseBreakdown([]).breakdown, []);
assert.equal(getBudgetStatus(undefined, [{ id: 1, category: "x", amount: 25000 }]).overBudget, true);
const scratch = [];
assert.equal(addExpense("Food", 100, scratch).id, 1);
assert.throws(() => addExpense("food", -5, scratch));
assert.throws(() => addExpense("food", Infinity, scratch));

console.log("All calculation checks passed.");
console.table(getExpenseBreakdown().breakdown);
