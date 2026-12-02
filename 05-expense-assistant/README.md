# 05 — AI Smart Expense Assistant

An agent with **four independent custom tools** (and a bonus fifth) that answers spending questions. All arithmetic is done in JavaScript, not by the LLM.

## Run

```bash
npm run check:05          # verifies the calculations against the reference table (no AI)
npm run start:05          # http://localhost:3005
npm run test:05           # in a second terminal (requests are spaced 10 s apart for the free tier)
node 05-expense-assistant/test-requests.js 10 11 12   # run only selected cases
```

## Endpoint

`POST /expenses/chat`

| Field | Type | Rules |
| --- | --- | --- |
| prompt | string | required, non-empty |
| confirmAddExpense | boolean | optional (bonus); must be `true` for `add_expense` to save anything |

```bash
curl -X POST http://localhost:3005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Where am I spending the most money and how much budget is left?"}'
```

200 → `{ "response": "..." }` · 400 → invalid input · 502 → agent failure.

## Tools

| Tool | Input | Output |
| --- | --- | --- |
| get_total_expenses | `{}` | `{ total, currency }` |
| get_category_expenses | `{ category }` | `{ found, category, total, transactions }` or not-found with known categories |
| get_expense_breakdown | `{}` | totals per category (sorted) + highest category |
| get_budget_status | `{ proposedAmount? }` | budget, spent, remaining; with `proposedAmount` also `fitsInBudget`, `exceedsBudgetBy` |
| add_expense (bonus) | `{ category, amount }` | adds to the in-memory list, only if the request confirmed it |

## How it works

- `data.js` holds the starter expenses and the INR 20,000 budget.
- `expenses.js` has pure functions using `filter`/`reduce` (grouping sums amounts, not record counts). The read-only functions never change the starter array.
- `check-calculations.js` uses `node:assert` to check every reference value, plus edge cases: unknown category, empty data, over budget, invalid amounts.
- `tools.js` wraps each function with `tool()` and Zod. No-argument tools use `z.object({})`. Each call is logged with its result.
- `server.js` has one agent with all tools. The system prompt says every number must come from a tool, and suggestions must follow the breakdown.
- **Bonus permission check:** the server turns `confirmAddExpense` into `configurable.allowWrites`, and `add_expense` checks it **in code**. Writing to an expense the model "decided" to add is blocked unless the HTTP request confirmed it. Added expenses live in memory and **reset when the server restarts**.

## Reference values (verified by `check:05`)

| Category | INR |
| --- | ---: |
| Shopping | 5,500 |
| Food | 2,200 |
| Entertainment | 2,200 |
| Travel | 1,800 |
| Utilities | 1,800 |
| **Total** | **13,500** |
| **Remaining (of 20,000)** | **6,500** |

## Tested scenarios

| Prompt | Result | Tools called |
| --- | --- | --- |
| How much have I spent? | INR 13,500 | get_total_expenses |
| How much did I spend on food? | INR 2,200 | get_category_expenses(food) |
| Which category is highest? | Shopping, INR 5,500 | get_expense_breakdown |
| How much budget remains? | INR 6,500 | get_budget_status |
| Can I spend another INR 8,000? | Exceeds budget by INR 1,500 | get_budget_status(8000) |
| How can I reduce expenses? | Suggestions based on the breakdown | get_expense_breakdown |
| How much did I spend on rent? | No rent recorded; lists categories | get_category_expenses(rent) |
| Most spending + budget left | Shopping, INR 6,500 left | get_expense_breakdown, get_budget_status |
| Blank prompt | HTTP 400 | — |
| Bonus: add expense, not confirmed | Nothing saved, asks to confirm | add_expense (refused) |
| Bonus: add expense, confirmed | Saved | add_expense |
| Food total after adding | INR 2,500 | get_category_expenses(food) |

> Free-tier note: Gemini's free tier allows ~15 requests/minute. Sending many agent requests quickly can return HTTP 502 (the log shows "Quota exceeded"). Wait a minute and retry.
