import "dotenv/config";
import { ChatGoogle } from "@langchain/google";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("Missing GEMINI_API_KEY in .env");
}

// Creates a LangChain Gemini chat model. Call it once at startup, not per request.
export function createChatModel(options = {}) {
  return new ChatGoogle({
    model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    apiKey: process.env.GEMINI_API_KEY,
    temperature: 0.3,
    maxRetries: 3,
    ...options,
  });
}
