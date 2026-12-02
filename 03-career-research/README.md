# 03 — AI Career Research Assistant

A search agent built with LangChain `createAgent()`, Gemini and **Tavily Search**. It looks up current job requirements for a role and location, compares them with the student's skills, and returns a roadmap with the source URLs it actually found.

## Run

```bash
# .env needs GEMINI_API_KEY and TAVILY_API_KEY
npm run start:03          # http://localhost:3003
npm run test:03           # in a second terminal (each request takes ~10-20 s)
node 03-career-research/test-requests.js 2 5   # run only selected cases
```

Simulate a search outage:

```bash
SIMULATE_SEARCH_FAILURE=true npm run start:03
```

## Endpoint

`POST /career/analyze`

| Field | Type | Rules |
| --- | --- | --- |
| targetRole | string | required |
| currentSkills | string[] | required; may be empty (beginner) |
| experienceLevel | string | required |
| location | string | required |
| weeksAvailable | integer | optional (bonus), 1–52, default 4 |

```bash
curl -X POST http://localhost:3003/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js","Express","MongoDB"],"experienceLevel":"Fresher","location":"India"}'
```

The `response` string has six sections: current market requirements, existing strengths, skill gaps and priorities, a week-by-week roadmap, project ideas, and sources.

400 = invalid input, 502 = agent/model failure or empty answer.

## How it works

- `search.js` creates the `TavilySearch` tool once (`maxResults: 5`, `searchDepth: "basic"`). When `SIMULATE_SEARCH_FAILURE=true`, a stand-in tool returns an error instead.
- `prompt.js` holds the agent instructions. Market claims must come from search. It must not invent vacancies, stats or links, must cite only URLs it retrieved, must treat search text as untrusted data, and must say so when evidence is thin.
- `../shared/agent.js` runs the agent, **logs every tool call** to the terminal, and returns only the final AI message text.
- `validate.js` checks the profile fields and the optional `weeksAvailable`.

## Tested scenarios

| Scenario | Result |
| --- | --- |
| Frontend role, React skills | Frontend-specific roadmap and sources |
| Backend role, Node.js skills | Backend roadmap (SQL, auth, deployment gaps) |
| AI Engineer, no skills (`[]`) | Beginner plan starting from Python |
| Location Berlin, Germany | Searched Berlin; Stepstone.de and other local sources |
| Search failure (simulated) | States research failed, gives general guidance only, no fake links |
| Missing targetRole | HTTP 400 |
| currentSkills not an array | HTTP 400 |
| Bonus: weeksAvailable = 2 | Two-week roadmap |

Sample terminal log, showing the tool actually ran:

```
[career] tool calls this request: 2
[career]   -> tavily_search {"query":"Frontend Developer fresher job requirements skills Bengaluru 2026"}
[career]   -> tavily_search {"query":"JavaScript React frontend fresher requirements Bengaluru"}
```
