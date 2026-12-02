// Small helpers shared by the Express servers.

export const isFilledString = (v) => typeof v === "string" && v.trim().length > 0;

// Pulls plain text out of an AI message (content may be a string or an array of parts).
export function messageText(message) {
  if (!message) return "";
  if (typeof message.text === "string") return message.text.trim();
  const { content } = message;
  if (typeof content === "string") return content.trim();
  if (Array.isArray(content)) {
    return content
      .filter((part) => part?.type === "text" && typeof part.text === "string")
      .map((part) => part.text)
      .join("")
      .trim();
  }
  return "";
}

// Turns malformed JSON bodies into a 400 instead of Express's default 500.
export function jsonErrorHandler(err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body must be valid JSON" });
  }
  next(err);
}
