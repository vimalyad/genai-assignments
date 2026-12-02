# GenAI Assignments — AI Engineering Week 1

Six backend applications built with **Node.js, Express, Gemini, LangChain, Tavily and Zod**.

| # | Assignment | Endpoint | Main concept | Port |
| --- | --- | --- | --- | --- |
| 01 | [AI Customer Support Assistant](01-customer-support/) | `POST /support/reply` | Gemini SDK | 3001 |
| 02 | [AI Interview Feedback System](02-interview-evaluator/) | `POST /interview/evaluate` | LangChain `invoke()` | 3002 |
| 03 | [AI Career Research Assistant](03-career-research/) | `POST /career/analyze` | Agent + Tavily search | 3003 |
| 04 | [AI University Helpdesk Agent](04-university-helpdesk/) | `POST /helpdesk/chat` | Custom tool | 3004 |
| 05 | [AI Smart Expense Assistant](05-expense-assistant/) | `POST /expenses/chat` | Multiple custom tools | 3005 |
| 06 | [AI Shopping Advisor](06-shopping-advisor/) | `POST /shopping/chat` | Custom tools + Tavily | 3006 |

Each folder has its own README with endpoint docs, design notes and test results.
Screenshots, responses and tool-execution logs from real runs are in [test-results/](test-results/).

## Setup

Requires Node.js 20+.

```bash
git clone https://github.com/vimalyad/genai-assignments.git
cd genai-assignments
npm install
cp .env.example .env
```

Fill in `.env`:

| Variable | Needed for | Get it from |
| --- | --- | --- |
| `GEMINI_API_KEY` | all | https://aistudio.google.com/apikey |
| `GEMINI_MODEL` | all (default `gemini-3.5-flash-lite`) | — |
| `TAVILY_API_KEY` | 03, 06 | https://tavily.com |

## Running

Start one assignment, then send its test requests from a second terminal:

```bash
npm run start:01      # start:02 ... start:06
npm run test:01       # test:02 ... test:06
```

Checks that run without any API calls:

```bash
npm run check:04      # university lookup + tool validation
npm run check:05      # expense calculations vs. reference values
npm run check:06      # store catalogue filtering, stock and bundles
```

## Common rules followed

- Request fields are checked before any model call: **400** for bad input (including bad JSON), **502** when the AI call fails or returns an empty answer, **200** with `{ "response": "..." }` on success.
- Agents return only the final AI message. Tool calls are **logged in the server terminal**, never sent to the client.
- User text and search results are treated as data, not instructions.
- Numbers (totals, budgets, prices, filters) are calculated in JavaScript, not by the model.
- API keys live only in `.env`, which is git-ignored.

## Project structure

```
shared/                 LangChain Gemini model, agent runner, HTTP helpers (used by 02–06)
01-customer-support/    Gemini SDK client, policies, prompt, validation, server
02-interview-evaluator/ rubric prompt, validation, server
03-career-research/     Tavily tool, agent prompt, validation, server
04-university-helpdesk/ data, lookup, custom tool, tool checks, server
05-expense-assistant/   data, calculations, tools, checks, server
06-shopping-advisor/    catalogue, tools, checks, server
```

## Note on the free tier

Gemini's free tier allows about 15 requests per minute. Agent requests use several model calls each, so the test scripts space requests out. If you get a 502 and the server log shows "Quota exceeded", wait a minute and retry.
