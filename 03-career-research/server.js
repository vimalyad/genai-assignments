import express from "express";
import { createAgent } from "langchain";
import { createChatModel } from "../shared/llm.js";
import { runAgent } from "../shared/agent.js";
import { jsonErrorHandler } from "../shared/http.js";
import { createSearchTool } from "./search.js";
import { SYSTEM_PROMPT, buildProfileMessage } from "./prompt.js";
import { DEFAULT_WEEKS, validateCareerRequest } from "./validate.js";

// Model, search tool and agent are created once and reused.
const agent = createAgent({
  model: createChatModel(),
  tools: [createSearchTool()],
  systemPrompt: SYSTEM_PROMPT,
});

const app = express();
app.use(express.json());

app.post("/career/analyze", async (req, res) => {
  const error = validateCareerRequest(req.body);
  if (error) return res.status(400).json({ error });

  const { targetRole, currentSkills, experienceLevel, location, weeksAvailable } = req.body;
  const prompt = buildProfileMessage({
    targetRole: targetRole.trim(),
    currentSkills: currentSkills.map((s) => s.trim()),
    experienceLevel: experienceLevel.trim(),
    location: location.trim(),
    weeksAvailable: weeksAvailable ?? DEFAULT_WEEKS,
  });

  try {
    const response = await runAgent(agent, prompt, "career");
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

const PORT = process.env.PORT_03 || 3003;
app.listen(PORT, () => {
  console.log(`Career research assistant running on http://localhost:${PORT}`);
});
