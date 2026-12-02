// Start the server first: npm run start:05
const BASE = `http://localhost:${process.env.PORT_05 || 3005}`;

const cases = [
  { prompt: "How much have I spent?" },
  { prompt: "How much did I spend on food?" },
  { prompt: "Which category is highest?" },
  { prompt: "How much budget remains?" },
  { prompt: "Can I spend another INR 8,000?" },
  { prompt: "How can I reduce expenses?" },
  { prompt: "How much did I spend on rent?" },
  { prompt: "Where am I spending the most money and how much budget is left?" },
  { prompt: "   " }, // expect 400
  // Bonus: add_expense without and with explicit confirmation
  { prompt: "Add a food expense of INR 300." },
  { prompt: "Add a food expense of INR 300.", confirmAddExpense: true },
  { prompt: "How much did I spend on food now?" },
];

// Free-tier Gemini allows ~15 requests/minute and each agent request uses 2-3,
// so the requests are spaced out. Override with DELAY_MS=0.
const DELAY_MS = Number(process.env.DELAY_MS ?? 10000);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Optional filter: node test-requests.js 10 11 12  (runs only those cases)
const pick = process.argv.slice(2).map(Number);
const selected = pick.length ? cases.filter((_, i) => pick.includes(i + 1)) : cases;

for (const [i, body] of selected.entries()) {
  if (i > 0) await wait(DELAY_MS);
  const res = await fetch(`${BASE}/expenses/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  const label = body.confirmAddExpense ? `${body.prompt} [confirmAddExpense=true]` : body.prompt;
  console.log(`\n=== ${JSON.stringify(label)} -> HTTP ${res.status}`);
  console.log(data.response ?? JSON.stringify(data));
}
