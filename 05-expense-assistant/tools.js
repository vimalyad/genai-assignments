import { tool } from "langchain";
import * as z from "zod";
import {
  addExpense, getBudgetStatus, getCategoryExpenses, getExpenseBreakdown, getTotalExpenses,
} from "./expenses.js";

const log = (name, args, result) =>
  console.log(`[tool] ${name}(${JSON.stringify(args)}) -> ${JSON.stringify(result)}`);

export const totalExpensesTool = tool(
  async () => {
    const result = getTotalExpenses();
    log("get_total_expenses", {}, result);
    return JSON.stringify(result);
  },
  {
    name: "get_total_expenses",
    description: "Returns the user's total spending this month (INR). Use for 'how much have I spent'.",
    schema: z.object({}),
  }
);

export const categoryExpensesTool = tool(
  async ({ category }) => {
    const result = getCategoryExpenses(category);
    log("get_category_expenses", { category }, result);
    return JSON.stringify(result);
  },
  {
    name: "get_category_expenses",
    description:
      "Returns total spending (INR) for ONE category, e.g. food or travel. " +
      "Returns found=false with the known categories if nothing is recorded for it.",
    schema: z.object({
      category: z.string().min(1).describe("Expense category name, e.g. food, travel, shopping"),
    }),
  }
);

export const expenseBreakdownTool = tool(
  async () => {
    const result = getExpenseBreakdown();
    log("get_expense_breakdown", {}, result);
    return JSON.stringify(result);
  },
  {
    name: "get_expense_breakdown",
    description:
      "Returns spending grouped by category (INR), sorted highest first, plus the highest " +
      "category. Use for comparisons, 'where do I spend most' and for saving suggestions.",
    schema: z.object({}),
  }
);

export const budgetStatusTool = tool(
  async ({ proposedAmount }) => {
    const result = getBudgetStatus(proposedAmount);
    log("get_budget_status", { proposedAmount }, result);
    return JSON.stringify(result);
  },
  {
    name: "get_budget_status",
    description:
      "Returns the monthly budget, total spent and remaining balance (INR). " +
      "Pass proposedAmount to check if an extra purchase fits; the result then includes " +
      "remainingAfterPurchase, fitsInBudget and exceedsBudgetBy.",
    schema: z.object({
      proposedAmount: z
        .number()
        .finite()
        .positive()
        .optional()
        .describe("Optional amount in INR the user is thinking of spending"),
    }),
  }
);

// Bonus. The permission check is done here in code using a flag the server sets
// from the HTTP request — not by trusting the model or the prompt text.
export const addExpenseTool = tool(
  async ({ category, amount }, config) => {
    if (config?.configurable?.allowWrites !== true) {
      const result = {
        added: false,
        reason:
          "AUTHORIZATION_REQUIRED: nothing was saved. The user must resend the request " +
          "with confirmAddExpense set to true to allow adding expenses.",
      };
      log("add_expense", { category, amount }, result);
      return JSON.stringify(result);
    }
    const expense = addExpense(category, amount);
    const result = {
      added: true,
      expense,
      note: "Stored in memory only; it will be lost when the server restarts.",
    };
    log("add_expense", { category, amount }, result);
    return JSON.stringify(result);
  },
  {
    name: "add_expense",
    description:
      "Records a NEW expense. Only use when the user explicitly asks to add/record an expense. " +
      "Saving only works if the user confirmed it in the request; otherwise the tool explains " +
      "that confirmation is required.",
    schema: z.object({
      category: z.string().min(1).describe("Expense category, e.g. food"),
      amount: z.number().finite().positive().describe("Amount in INR, greater than 0"),
    }),
  }
);

export const expenseTools = [
  totalExpensesTool,
  categoryExpensesTool,
  expenseBreakdownTool,
  budgetStatusTool,
  addExpenseTool,
];
