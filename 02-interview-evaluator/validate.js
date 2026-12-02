import { isFilledString } from "../shared/http.js";

const REQUIRED = ["topic", "difficulty", "question", "candidateAnswer"];

export function validateEvaluationRequest(body) {
  if (!body || typeof body !== "object") return "Request body must be a JSON object";

  for (const field of REQUIRED) {
    if (!isFilledString(body[field])) return `${field} must be a non-empty string`;
  }
  // Bonus: optional reference answer.
  if (body.referenceAnswer !== undefined && !isFilledString(body.referenceAnswer)) {
    return "referenceAnswer, when provided, must be a non-empty string";
  }
  return null;
}
