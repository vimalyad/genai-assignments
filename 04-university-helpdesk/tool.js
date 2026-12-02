import { tool } from "langchain";
import * as z from "zod";
import { AVAILABLE_TOPICS, getUniversityInformation } from "./lookup.js";

export const universityInfoTool = tool(
  async ({ topic }) => {
    const result = getUniversityInformation(topic);
    console.log(`[tool] get_university_information(${JSON.stringify(topic)}) -> found=${result.found}`);
    return JSON.stringify(result);
  },
  {
    name: "get_university_information",
    description:
      "Looks up the official university policy for ONE topic. " +
      `Known topics: ${AVAILABLE_TOPICS.join(", ")}. ` +
      "Call it once per topic; call it several times when a question covers several topics. " +
      "Returns found=false when the university has no information on that topic.",
    schema: z.object({
      topic: z
        .string()
        .min(1)
        .describe(`One university topic, preferably one of: ${AVAILABLE_TOPICS.join(", ")}`),
    }),
  }
);
