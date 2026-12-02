import express from "express";
import { createAgent } from "langchain";
import { createChatModel } from "../shared/llm.js";
import { runAgent } from "../shared/agent.js";
import { isFilledString, jsonErrorHandler } from "../shared/http.js";
import { expenseTools } from "./tools.js";

const SYSTEM_PROMPT = `
You are a personal budgeting assistant. All amounts are in INR for one month.

- Every number you state (totals, category amounts, remaining budget, differences)
  must come from a tool result. Never do arithmetic yourself and never guess numbers.
- Use get_budget_status with proposedAmount to check whether a planned purchase fits.
- A question can need several tools (e.g. highest category AND remaining budget):
  call every tool needed before answering.
- If a category has no recorded expenses, say so and mention the categories that exist.
- Clearly separate facts from the data and your own suggestions. Suggestions must be
  based on the actual breakdown (e.g. the biggest discretionary categories).
- Only call add_expense when the user explicitly asks to add/record an expense. If it
  says authorization is required, tell the user nothing was saved and how to confirm.
- Format money like "INR 13,500". Keep answers short.
`.trim();

const agent = createAgent({
  model: createChatModel({ temperature: 0 }),
  tools: expenseTools,
  systemPrompt: SYSTEM_PROMPT,
});

const app = express();
app.use(express.json());

app.post("/expenses/chat", async (req, res) => {
  const { prompt, confirmAddExpense } = req.body ?? {};
  if (!isFilledString(prompt)) {
    return res.status(400).json({ error: "prompt must be a non-empty string" });
  }
  if (confirmAddExpense !== undefined && typeof confirmAddExpense !== "boolean") {
    return res.status(400).json({ error: "confirmAddExpense, when provided, must be a boolean" });
  }

  try {
    const response = await runAgent(agent, prompt.trim(), "expenses", {
      configurable: { allowWrites: confirmAddExpense === true },
    });
    if (!response) {
      return res.status(502).json({ error: "AI service returned an empty answer" });
    }
    return res.json({ response });
  } catch (err) {
    console.error("Agent call failed:", err.message);
    return res.status(502).json({ error: "AI service failed" });
  }
});

app.use(jsonErrorHandler);

const PORT = process.env.PORT_05 || 3005;
app.listen(PORT, () => {
  console.log(`Expense assistant running on http://localhost:${PORT}`);
});
