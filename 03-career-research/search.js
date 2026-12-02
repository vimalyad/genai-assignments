import "dotenv/config";
import { tool } from "langchain";
import { TavilySearch } from "@langchain/tavily";
import * as z from "zod";

// Set SIMULATE_SEARCH_FAILURE=true to test how the agent behaves when search is down.
function createFailingSearch() {
  return tool(
    async ({ query }) => {
      console.log(`[search] simulated failure for query: ${query}`);
      return "SEARCH_ERROR: The search service is unavailable. No results were retrieved.";
    },
    {
      name: "tavily_search",
      description: "Searches the web for current information.",
      schema: z.object({ query: z.string().describe("Search query") }),
    }
  );
}

export function createSearchTool() {
  if (process.env.SIMULATE_SEARCH_FAILURE === "true") return createFailingSearch();

  if (!process.env.TAVILY_API_KEY) {
    throw new Error("Missing TAVILY_API_KEY in .env");
  }
  return new TavilySearch({
    maxResults: 5,
    topic: "general",
    searchDepth: "basic",
  });
}
