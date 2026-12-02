import express from "express";
import { createAgent } from "langchain";
import { createChatModel } from "../shared/llm.js";
import { runAgent } from "../shared/agent.js";
import { isFilledString, jsonErrorHandler } from "../shared/http.js";
import { AVAILABLE_TOPICS } from "./lookup.js";
import { universityInfoTool } from "./tool.js";

// The policies themselves are NOT in the prompt — only the topic names.
// The agent has to call the tool to get any university fact.
const SYSTEM_PROMPT = `
You are a university helpdesk assistant.

- Topics the university has information on: ${AVAILABLE_TOPICS.join(", ")}.
- For ANY university-specific fact (dates, rules, hours, eligibility, penalties) you
  must call get_university_information first. Never answer from memory.
- Map the student's wording to a topic (e.g. "closing time" -> library,
  "exam date" -> examination, "fee deadline" -> fees).
- If a question covers several topics, call the tool once for each topic.
- If the tool returns found=false, or the question is not about a known topic, say
  the helpdesk does not have that information and suggest contacting the relevant
  university office. Never invent policies.
- Apply the policy to the student's situation (e.g. compare their attendance or time
  with the rule), but do not invent consequences that the policy does not state.
- Eligibility to apply is not a guarantee of selection; say so when relevant.
- Keep answers short and clear.
`.trim();

const agent = createAgent({
  model: createChatModel({ temperature: 0 }),
  tools: [universityInfoTool],
  systemPrompt: SYSTEM_PROMPT,
});

const app = express();
app.use(express.json());

app.post("/helpdesk/chat", async (req, res) => {
  const { prompt } = req.body ?? {};
  if (!isFilledString(prompt)) {
    return res.status(400).json({ error: "prompt must be a non-empty string" });
  }

  try {
    const response = await runAgent(agent, prompt.trim(), "helpdesk");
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

const PORT = process.env.PORT_04 || 3004;
app.listen(PORT, () => {
  console.log(`University helpdesk running on http://localhost:${PORT}`);
});
