import { ALLOWED_TONES } from "./policies.js";

const isFilledString = (v) => typeof v === "string" && v.trim().length > 0;

// Returns an error message, or null when the body is valid.
export function validateSupportRequest(body) {
  const { customerName, complaint, tone } = body ?? {};

  if (!isFilledString(customerName)) return "customerName must be a non-empty string";
  if (!isFilledString(complaint)) return "complaint must be a non-empty string";
  if (!isFilledString(tone)) return "tone must be a non-empty string";
  if (!ALLOWED_TONES.includes(tone.trim().toLowerCase())) {
    return `tone must be one of: ${ALLOWED_TONES.join(", ")}`;
  }
  return null;
}
