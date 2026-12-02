# 04 — AI University Helpdesk Agent

An agent that answers university questions using **one custom tool**, `get_university_information`. The tool is built with LangChain's `tool()` helper and a Zod schema. No Tavily: every university fact comes from the tool.

## Run

```bash
npm run check:04          # tests the lookup function and tool on their own (no AI)
npm run start:04          # http://localhost:3004
npm run test:04           # in a second terminal
```

## Endpoint

`POST /helpdesk/chat` with `{"prompt": "What happens if my attendance is 70%?"}`

```bash
curl -X POST http://localhost:3004/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"What happens if my attendance is 70%?"}'
```

200 → `{ "response": "..." }` · 400 → blank/missing prompt or invalid JSON · 502 → agent failure.

## Tool contract

| Name | Input | Output |
| --- | --- | --- |
| get_university_information | `{ topic: string }` | `{ found: true, topic, information }` or `{ found: false, topic, message }` |

## How it works

- `data.js` has the fictional starter data, kept apart from user input.
- `lookup.js` is plain JavaScript lookup. It ignores case and extra spaces, matches the exact topic first, then a simple prefix or plural match (`exam` → `examination`, `fee` → `fees`). Unknown topics return `found: false`.
- `tool.js` wraps the lookup with `tool()`. It has a clear name, a description listing the known topics, and a Zod `{ topic: string }` schema. Each call is logged.
- `server.js` holds the agent. The system prompt lists **only the topic names, not the policies**, so the agent must call the tool to answer. Several topics mean several calls. Missing info leads to "not available", not a guess.
- `tool-check.js` calls the function and `tool.invoke()` directly: a valid topic, an unknown topic, and an invalid type (rejected by Zod).

Changing `data.js` changes the answers right away. No retraining is needed.

## Tested scenarios

| Prompt | Result | Tool calls |
| --- | --- | --- |
| Can I enter the library at 9 PM? | Yes, open until 10 PM | library |
| What time does the library close? | 10 PM | library |
| When must I pay fees? | December 5 | fees |
| Is 70% attendance enough? | No, minimum is 75% | attendance |
| When are exams and fees due? | Dec 15 and Dec 5 | examination, fees |
| What is the hostel Wi-Fi password? | Not available, contact the office | none |
| Guaranteed scholarship with 9.2 CGPA? | Eligible to apply, not guaranteed | scholarship |
| Assignment 3 days late? | 10%/day, so 30% | assignments |
| Empty prompt | HTTP 400 | — |
