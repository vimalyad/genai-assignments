// Verifies the store logic without any AI. Run: node 06-shopping-advisor/check-catalog.js
import assert from "node:assert/strict";
import { calculateBundle, checkStock, filterProducts, ramToGB, searchProduct } from "./catalog.js";

assert.equal(ramToGB("16GB"), 16);
assert.equal(ramToGB(undefined), null);

assert.equal(searchProduct("MacBook Air").product.price, 90000);
assert.equal(searchProduct("  macbook air ").found, true);
assert.equal(searchProduct("vivobook").product.name, "ASUS Vivobook");
assert.equal(searchProduct("iPhone 15").found, false);

const under60 = filterProducts({ category: "laptop", maxPrice: 60000 });
assert.deepEqual(under60.products.map((p) => p.name), ["Lenovo IdeaPad", "ASUS Vivobook", "Dell Inspiron"]); // 60000 included
const ram16 = filterProducts({ category: "laptop", maxPrice: 60000, minRamGB: 16 });
assert.deepEqual(ram16.products.map((p) => [p.name, p.inStock]), [["ASUS Vivobook", true], ["Dell Inspiron", false]]);
assert.equal(filterProducts({ category: "accessories", minRamGB: 8 }).count, 0);
assert.equal(filterProducts({ category: "laptop", minRamGB: 64 }).count, 0);
assert.equal(filterProducts({ category: "phones" }).count, 0);

assert.equal(checkStock("Dell Inspiron").available, false);
assert.equal(checkStock("Logitech Mouse").stock, 20);
assert.equal(checkStock("Pixel").found, false);

const bundle = calculateBundle([{ productName: "ASUS Vivobook", quantity: 1 }, { productName: "Logitech Mouse", quantity: 1 }], 60000);
assert.equal(bundle.total, 56500);
assert.equal(bundle.withinBudget, true);
assert.equal(calculateBundle([{ productName: "Dell Inspiron", quantity: 1 }]).problems.length, 1);

console.log("All catalogue checks passed.");
console.table(ram16.products);
