import assert from "node:assert/strict";
import { categorize, formatPrice, thesianPrice, renderTable } from "../scripts/guide.js";

assert.equal(categorize({ type: "weapon", typeValue: "martialM" }), "weapons");
assert.equal(categorize({ type: "weapon", rarity: "rare" }), "weapons");       // magic weapons stay under Weapons
assert.equal(categorize({ type: "consumable", typeValue: "ammo" }), "weapons");
assert.equal(categorize({ type: "consumable", typeValue: "potion", rarity: "common" }), "wondrous");
assert.equal(categorize({ type: "consumable", typeValue: "food" }), "gear");
assert.equal(categorize({ type: "equipment", typeValue: "heavy" }), "armor");
assert.equal(categorize({ type: "equipment", typeValue: "shield", rarity: "rare" }), "armor");
assert.equal(categorize({ type: "equipment", typeValue: "ring" }), "wondrous");
assert.equal(categorize({ type: "equipment", typeValue: "clothing" }), "gear");
assert.equal(categorize({ type: "equipment", typeValue: "clothing", properties: ["mgc"] }), "wondrous");
assert.equal(categorize({ type: "equipment", typeValue: "vehicle" }), "vehicles");
assert.equal(categorize({ type: "tool" }), "tools");
assert.equal(categorize({ type: "container" }), "gear");
assert.equal(categorize({ type: "loot", typeValue: "gem" }), "trade");
assert.equal(categorize({ type: "spell" }), null);

assert.equal(formatPrice({ value: 45, denomination: "sp" }), "45 sp");
assert.equal(formatPrice({ value: 1500, denomination: "gp" }), "1,500 gp");
assert.equal(formatPrice({ value: 0, denomination: "gp" }), "—");
assert.equal(formatPrice(null), "—");

assert.deepEqual(thesianPrice({ value: 45, denomination: "gp" }), { value: 45, denomination: "sp" });
assert.equal(thesianPrice({ value: 0, denomination: "gp" }), null);
assert.equal(thesianPrice(15), null);

const html = renderTable([
  { name: "Longsword", uuid: "Compendium.dnd5e.items.Item.x", price: { value: 15, denomination: "gp" }, thesian: { value: 15, denomination: "sp" }, rarity: "" },
  { name: "Dagger <b>", uuid: "", price: { value: 2, denomination: "gp" }, thesian: { value: 2, denomination: "sp" }, rarity: "" }
]);
assert.ok(html.indexOf("Dagger") < html.indexOf("Longsword"), "sorted by name");
assert.ok(html.includes("&lt;b&gt;") && html.includes("@UUID[Compendium.dnd5e.items.Item.x]{Longsword}") && html.includes("15 sp") && html.includes("15 gp"));

console.log("All guide tests passed.");
