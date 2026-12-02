import { isFilledString } from "../shared/http.js";

export const DEFAULT_WEEKS = 4;

export function validateCareerRequest(body) {
  if (!body || typeof body !== "object") return "Request body must be a JSON object";

  const { targetRole, currentSkills, experienceLevel, location, weeksAvailable } = body;

  if (!isFilledString(targetRole)) return "targetRole must be a non-empty string";
  if (!isFilledString(experienceLevel)) return "experienceLevel must be a non-empty string";
  if (!isFilledString(location)) return "location must be a non-empty string";

  // An empty array is allowed (beginner), but every item must be a non-empty string.
  if (!Array.isArray(currentSkills) || !currentSkills.every(isFilledString)) {
    return "currentSkills must be an array of non-empty strings (it may be empty)";
  }

  // Bonus: optional weeksAvailable.
  if (weeksAvailable !== undefined) {
    if (!Number.isInteger(weeksAvailable) || weeksAvailable < 1 || weeksAvailable > 52) {
      return "weeksAvailable, when provided, must be an integer from 1 to 52";
    }
  }
  return null;
}
