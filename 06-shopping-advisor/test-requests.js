// Start the server first: npm run start:06
const BASE = `http://localhost:${process.env.PORT_06 || 3006}`;

const prompts = [
  "What is the price of the MacBook Air?",
  "Which laptops are under or equal to INR 60,000?",
  "Is the Dell Inspiron available?",
  "Recommend an available 16GB laptop within INR 60,000.",
  "Compare the ASUS Vivobook price in your store with online prices.",
  "I need a laptop plus a mouse and keyboard, all within INR 60,000. What can I buy?",
  "What is an operating system?",
  "I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?",
  "", // expect 400
];

// Free-tier Gemini allows ~15 requests/minute; agent requests use several each.
const DELAY_MS = Number(process.env.DELAY_MS ?? 12000);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Optional filter: node test-requests.js 5 6
const pick = process.argv.slice(2).map(Number);
const selected = pick.length ? prompts.filter((_, i) => pick.includes(i + 1)) : prompts;

for (const [i, prompt] of selected.entries()) {
  if (i > 0) await wait(DELAY_MS);
  const res = await fetch(`${BASE}/shopping/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });
  const data = await res.json();
  console.log(`\n=== ${JSON.stringify(prompt)} -> HTTP ${res.status}`);
  console.log(data.response ?? JSON.stringify(data));
}
