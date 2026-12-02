# Test Results

Captured from real runs against the live Gemini and Tavily APIs on 2 December 2026, with the test scripts in each assignment folder.

- `responses.txt` / `responses.png`: every request sent and the HTTP status and JSON response.
- `server-log.txt` / `server-log.png`: the server terminal, showing **actual tool execution** for the agents.
- `check-0X.txt` / `.png`: the offline checks of the business logic (no AI).

| # | Responses | Tool-execution log | Notes |
| --- | --- | --- | --- |
| 01 | [responses](01-customer-support/responses.png) | — (no tools) | 8 requests: 6 × 200, 2 × 400 |
| 02 | [responses](02-interview-evaluator/responses.png) | — (no tools) | 7 requests: injection scored 0/10 |
| 03 | [responses](03-career-research/responses.png) | [server log](03-career-research/server-log.png) | Search failure: [response](03-career-research/responses-search-failure.png), [log](03-career-research/server-log-search-failure.png) |
| 04 | [responses](04-university-helpdesk/responses.png) | [server log](04-university-helpdesk/server-log.png) | [tool checks](check-04.png) |
| 05 | [responses](05-expense-assistant/responses.png) | [server log](05-expense-assistant/server-log.png) | [calculation checks](check-05.png) |
| 06 | [responses](06-shopping-advisor/responses.png) | [server log](06-shopping-advisor/server-log.png) | [catalogue checks](check-06.png) |

Results summary: **all 53 requests returned the expected status** (45 × 200, 8 × 400, including the search-failure run), and all offline checks passed. AI wording changes from run to run. The facts, numbers and tool calls are what was checked.

To reproduce: `npm run start:0X` in one terminal, `npm run test:0X` in another.
