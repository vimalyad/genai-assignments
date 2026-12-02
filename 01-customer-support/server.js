import express from "express";
import { generateWithRetry, model } from "./gemini.js";
import { buildSupportPrompt } from "./prompt.js";
import { validateSupportRequest } from "./validate.js";

const app = express();
app.use(express.json());

app.post("/support/reply", async (req, res) => {
  const error = validateSupportRequest(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const prompt = buildSupportPrompt({
    customerName: req.body.customerName.trim(),
    complaint: req.body.complaint.trim(),
    tone: req.body.tone.trim().toLowerCase(),
  });

  try {
    const result = await generateWithRetry({
      model,
      contents: prompt,
      config: { temperature: 0.4 },
    });

    const reply = result.text?.trim();
    if (!reply) {
      return res.status(502).json({ error: "AI service returned an empty reply" });
    }
    return res.json({ response: reply });
  } catch (err) {
    console.error("Gemini call failed:", err.message);
    return res.status(502).json({ error: "AI service failed" });
  }
});

// Bad JSON bodies should be a 400, not a 500.
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body must be valid JSON" });
  }
  next(err);
});

const PORT = process.env.PORT_01 || 3001;
app.listen(PORT, () => {
  console.log(`Customer support assistant running on http://localhost:${PORT}`);
});
