import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("Missing GEMINI_API_KEY in .env");
}

export const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

// One client, created once and reused by every request.
export const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const RETRYABLE = [429, 500, 503];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// generateContent with a small retry for temporary overload / rate-limit errors.
export async function generateWithRetry(request, attempts = 3) {
  for (let i = 1; ; i++) {
    try {
      return await ai.models.generateContent(request);
    } catch (err) {
      const status = err.status ?? err.code;
      if (i >= attempts || !RETRYABLE.includes(status)) throw err;
      console.warn(`Gemini returned ${status}, retrying (${i}/${attempts - 1})...`);
      await wait(1000 * i);
    }
  }
}
