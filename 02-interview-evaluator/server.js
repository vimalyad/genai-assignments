import express from "express";
import { createChatModel } from "../shared/llm.js";
import { jsonErrorHandler, messageText } from "../shared/http.js";
import { buildEvaluationMessages } from "./prompt.js";
import { validateEvaluationRequest } from "./validate.js";

// Low temperature for more consistent grading (still not deterministic).
const llm = createChatModel({ temperature: 0.2 });

const app = express();
app.use(express.json());

app.post("/interview/evaluate", async (req, res) => {
  const error = validateEvaluationRequest(req.body);
  if (error) return res.status(400).json({ error });

  const { topic, difficulty, question, candidateAnswer, referenceAnswer } = req.body;
  const messages = buildEvaluationMessages({
    topic: topic.trim(),
    difficulty: difficulty.trim(),
    question: question.trim(),
    candidateAnswer: candidateAnswer.trim(),
    referenceAnswer: referenceAnswer?.trim(),
  });

  try {
    const aiMessage = await llm.invoke(messages);
    const response = messageText(aiMessage);
    if (!response) {
      return res.status(502).json({ error: "AI service returned an empty evaluation" });
    }
    return res.json({ response });
  } catch (err) {
    console.error("LangChain call failed:", err.message);
    return res.status(502).json({ error: "AI service failed" });
  }
});

app.use(jsonErrorHandler);

const PORT = process.env.PORT_02 || 3002;
app.listen(PORT, () => {
  console.log(`Interview evaluator running on http://localhost:${PORT}`);
});
