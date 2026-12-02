// Deterministic store logic. Filtering and price maths never go through the LLM.
import { CURRENCY, products } from "./data.js";

const normalize = (text) => text.trim().toLowerCase().replace(/\s+/g, " ");

// "16GB" -> 16, "8 gb" -> 8, missing -> null
export function ramToGB(ram) {
  if (typeof ram !== "string") return null;
  const match = ram.match(/(\d+(?:\.\d+)?)\s*gb/i);
  return match ? Number(match[1]) : null;
}

const view = (p) => ({
  name: p.name,
  category: p.category,
  price: p.price,
  currency: CURRENCY,
  ram: p.ram ?? null,
  stock: p.stock,
  inStock: p.stock > 0,
});

// Exact name match first, then a partial match ("vivobook", "macbook").
// More than one partial match is reported as ambiguous instead of guessing.
export function findProduct(productName) {
  const wanted = normalize(productName);
  const exact = products.find((p) => normalize(p.name) === wanted);
  if (exact) return { status: "found", product: exact };

  const partial = products.filter(
    (p) => normalize(p.name).includes(wanted) || wanted.includes(normalize(p.name))
  );
  if (partial.length === 1) return { status: "found", product: partial[0] };
  if (partial.length > 1) return { status: "ambiguous", matches: partial.map((p) => p.name) };
  return { status: "not_found" };
}

export function searchProduct(productName) {
  const result = findProduct(productName);
  if (result.status === "found") return { found: true, product: view(result.product) };
  if (result.status === "ambiguous") {
    return { found: false, ambiguous: true, matches: result.matches, message: "Several products match; ask which one." };
  }
  return { found: false, message: `No product named "${productName}" in our store.` };
}

// maxPrice is inclusive. minRamGB excludes products without a RAM value (e.g. accessories).
// Out-of-stock items are still returned (with inStock=false) so the agent can disclose them.
export function filterProducts({ category, maxPrice, minRamGB }) {
  const wanted = normalize(category);
  const matches = products
    .filter((p) => p.category === wanted)
    .filter((p) => maxPrice === undefined || p.price <= maxPrice)
    .filter((p) => {
      if (minRamGB === undefined) return true;
      const ram = ramToGB(p.ram);
      return ram !== null && ram >= minRamGB;
    })
    .sort((a, b) => a.price - b.price)
    .map(view);

  return {
    filters: { category: wanted, maxPrice: maxPrice ?? null, minRamGB: minRamGB ?? null },
    count: matches.length,
    products: matches,
    knownCategories: [...new Set(products.map((p) => p.category))],
  };
}

export function checkStock(productName) {
  const result = findProduct(productName);
  if (result.status !== "found") return searchProduct(productName);
  const p = result.product;
  return {
    found: true,
    name: p.name,
    stock: p.stock,
    available: p.stock > 0,
    message: p.stock > 0 ? `${p.stock} unit(s) in stock.` : "Out of stock — not available to buy right now.",
  };
}

// Bonus: combined price of selected products, optionally checked against a budget.
export function calculateBundle(items, budget) {
  const lines = [];
  const problems = [];

  for (const { productName, quantity } of items) {
    const result = findProduct(productName);
    if (result.status !== "found") {
      problems.push(`"${productName}" is ${result.status === "ambiguous" ? "ambiguous" : "not in the store"}`);
      continue;
    }
    const p = result.product;
    if (p.stock < quantity) {
      problems.push(`${p.name}: only ${p.stock} in stock, ${quantity} requested`);
    }
    lines.push({ name: p.name, unitPrice: p.price, quantity, lineTotal: p.price * quantity });
  }

  const total = lines.reduce((sum, l) => sum + l.lineTotal, 0);
  const result = { items: lines, total, currency: CURRENCY, problems };
  if (budget !== undefined) {
    result.budget = budget;
    result.withinBudget = total <= budget;
    result.difference = budget - total; // negative = over budget
  }
  return result;
}
