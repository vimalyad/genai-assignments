# 06 — AI Shopping Advisor and Market Comparison Agent

One agent that combines **three custom store tools** (plus a bonus bundle tool) with **Tavily web search**. Store facts come from the catalogue; online prices come from Tavily, used only when a comparison or market research is asked for.

## Run

```bash
# .env needs GEMINI_API_KEY and TAVILY_API_KEY
npm run check:06          # verifies the catalogue logic (no AI)
npm run start:06          # http://localhost:3006
npm run test:06           # in a second terminal (requests spaced 12 s apart for the free tier)
node 06-shopping-advisor/test-requests.js 5 6   # run only selected cases
```

## Endpoint

`POST /shopping/chat` with `{"prompt": "..."}`

```bash
curl -X POST http://localhost:3006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?"}'
```

200 → `{ "response": "..." }` · 400 → blank/missing prompt or invalid JSON · 502 → agent failure.

## Tools

| Tool | Type | Input | Purpose |
| --- | --- | --- | --- |
| search_product | Custom | `productName` | Store price, RAM, stock of one product |
| filter_products | Custom | `category`, `maxPrice?`, `minRamGB?` | Filter in JS; `maxPrice` inclusive; returns out-of-stock items with `inStock: false` |
| check_stock | Custom | `productName` | Availability of one product |
| calculate_bundle (bonus) | Custom | `items[{productName, quantity}]`, `budget?` | Exact combined price and budget check |
| tavily_search | External | `query` | Online prices / market research only |

## How it works

- `catalog.js` holds the store logic in plain JavaScript. RAM strings like `"16GB"` are parsed to numbers. When `minRamGB` is set, items without RAM (accessories) are left out. Names ignore case and allow a partial match ("vivobook"). If several products match, the tool asks which one instead of guessing.
- `check-catalog.js` covers the edge cases: exact and partial name, unknown product, zero stock, price equal to the budget (included), RAM that's too high, and bundle totals.
- `tools.js` wraps each function with `tool()` and Zod. Budgets must be non-negative finite numbers, RAM a positive integer, and quantities positive integers.
- `server.js` holds the agent instructions. They say which source backs each kind of claim, that out-of-stock items can't be recommended as buyable, that Tavily is only for comparisons, and that store price, external price and recommendation must be labelled. If configurations may differ, it must say the comparison isn't like-for-like.

## Tested scenarios

| Prompt | Result | Tools called |
| --- | --- | --- |
| Price of MacBook Air? | INR 90,000 | search_product |
| Laptops ≤ INR 60,000? | Lenovo, ASUS, Dell (Dell out of stock) | filter_products |
| Is Dell Inspiron available? | Out of stock | check_stock |
| Available 16GB laptop ≤ INR 60,000 | ASUS Vivobook (Dell shown as out of stock) | filter_products |
| Compare ASUS Vivobook with online prices | Store vs online prices with links, model uncertainty disclosed | search_product, tavily_search |
| Laptop + mouse + keyboard ≤ INR 60,000 | ASUS bundle = 60,000, Lenovo bundle = 50,000 | filter_products ×2, calculate_bundle ×2 |
| What is an operating system? | Direct answer | none |
| Student, ≤ 60000, ≥ 16GB | ASUS Vivobook | filter_products |
| Empty prompt | HTTP 400 | — |

Store questions never triggered a web search. Tavily ran only for the comparison request.
