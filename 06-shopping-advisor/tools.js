import "dotenv/config";
import { tool } from "langchain";
import { TavilySearch } from "@langchain/tavily";
import * as z from "zod";
import { calculateBundle, checkStock, filterProducts, searchProduct } from "./catalog.js";

const log = (name, args, result) =>
  console.log(`[tool] ${name}(${JSON.stringify(args)}) -> ${JSON.stringify(result)}`);

export const searchProductTool = tool(
  async ({ productName }) => {
    const result = searchProduct(productName);
    log("search_product", { productName }, result);
    return JSON.stringify(result);
  },
  {
    name: "search_product",
    description:
      "Looks up ONE specific product in OUR store by name. Returns its store price (INR), " +
      "RAM, category and stock. Use for 'price of X' or details of a named product.",
    schema: z.object({
      productName: z.string().min(1).describe("Product name, e.g. 'MacBook Air'"),
    }),
  }
);

export const filterProductsTool = tool(
  async (args) => {
    const result = filterProducts(args);
    log("filter_products", args, result);
    return JSON.stringify(result);
  },
  {
    name: "filter_products",
    description:
      "Finds products in OUR store by category with optional max price (inclusive, INR) " +
      "and minimum RAM in GB. Returns matches with stock, including out-of-stock items " +
      "(inStock=false). Categories: laptop, accessories.",
    schema: z.object({
      category: z.string().min(1).describe("Product category: 'laptop' or 'accessories'"),
      maxPrice: z.number().finite().nonnegative().optional().describe("Maximum price in INR (inclusive)"),
      minRamGB: z.number().int().positive().max(1024).optional().describe("Minimum RAM in GB, e.g. 16"),
    }),
  }
);

export const checkStockTool = tool(
  async ({ productName }) => {
    const result = checkStock(productName);
    log("check_stock", { productName }, result);
    return JSON.stringify(result);
  },
  {
    name: "check_stock",
    description: "Checks whether ONE named product is available in OUR store right now (stock count).",
    schema: z.object({
      productName: z.string().min(1).describe("Product name, e.g. 'Dell Inspiron'"),
    }),
  }
);

// Bonus: combined price for several products, checked against a budget.
export const calculateBundleTool = tool(
  async ({ items, budget }) => {
    const result = calculateBundle(items, budget);
    log("calculate_bundle", { items, budget }, result);
    return JSON.stringify(result);
  },
  {
    name: "calculate_bundle",
    description:
      "Calculates the exact combined store price of several products (with quantities) and " +
      "whether it fits a budget. Use whenever the user wants more than one product together.",
    schema: z.object({
      items: z
        .array(
          z.object({
            productName: z.string().min(1).describe("Product name"),
            quantity: z.number().int().positive().max(100).describe("How many units"),
          })
        )
        .min(1),
      budget: z.number().finite().nonnegative().optional().describe("Total budget in INR"),
    }),
  }
);

export function createWebSearchTool() {
  if (!process.env.TAVILY_API_KEY) {
    throw new Error("Missing TAVILY_API_KEY in .env");
  }
  return new TavilySearch({ maxResults: 5, topic: "general", searchDepth: "basic" });
}
