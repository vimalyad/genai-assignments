import { universityInformation } from "./data.js";

export const AVAILABLE_TOPICS = universityInformation.map((item) => item.topic);

const normalize = (text) => text.trim().toLowerCase().replace(/\s+/g, " ");

// Plain JavaScript lookup, no AI involved.
// Matches the exact topic first, then a simple singular/plural or prefix match
// ("exam" -> "examination", "fee" -> "fees", "assignment" -> "assignments").
export function getUniversityInformation(topic) {
  const wanted = normalize(topic);

  const match =
    universityInformation.find((item) => item.topic === wanted) ??
    universityInformation.find(
      (item) =>
        wanted.length >= 3 &&
        (item.topic.startsWith(wanted) || wanted.startsWith(item.topic.replace(/s$/, "")))
    );

  if (!match) {
    return { found: false, topic: wanted, message: "No university information found for this topic." };
  }
  return { found: true, topic: match.topic, information: match.information };
}
