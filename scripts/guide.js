/**
 * Price-guide logic (no Foundry code, so it can be tested with plain Node):
 * sort items into categories and format Thesian prices.
 */
import { convertPrice } from "./convert.js";

/** Pages of the guide, in order. */
export const CATEGORIES = [
  { id: "weapons", label: "Weapons & Ammunition" },
  { id: "armor", label: "Armor & Shields" },
  { id: "wondrous", label: "Wondrous & Magic Items" },
  { id: "tools", label: "Tools & Instruments" },
  { id: "gear", label: "Mundane Gear & Supplies" },
  { id: "trade", label: "Trade Goods & Treasure" },
  { id: "vehicles", label: "Vehicles, Mounts & Transport" }
];

const ARMOR_TYPES = new Set(["light", "medium", "heavy", "shield"]);
const MAGIC_EQUIPMENT_TYPES = new Set(["ring", "rod", "wand", "wondrous", "trinket"]);

/**
 * @param {{type:string, typeValue?:string, rarity?:string, properties?:Iterable<string>}} item
 * @returns {string|null} a CATEGORIES id, or null if the item doesn't belong in a price guide
 */
export function categorize({ type, typeValue = "", rarity = "", properties = [] }) {
  const magic = Boolean(rarity) || new Set(properties).has("mgc");
  switch (type) {
    case "weapon": return "weapons";
    case "consumable": return typeValue === "ammo" ? "weapons" : (magic ? "wondrous" : "gear");
    case "equipment":
      if (ARMOR_TYPES.has(typeValue)) return "armor";
      if (MAGIC_EQUIPMENT_TYPES.has(typeValue) || magic) return "wondrous";
      if (typeValue === "vehicle") return "vehicles";
      return "gear";
    case "tool": return magic ? "wondrous" : "tools";
    case "container": return magic ? "wondrous" : "gear";
    case "loot": return magic ? "wondrous" : "trade";
    default: return null;
  }
}

/** "45 sp", or "—" for items with no price. */
export function formatPrice(price) {
  if (!price || !price.value) return "—";
  return `${Number(price.value).toLocaleString("en-US")} ${price.denomination}`;
}

/** Price shown as the Thesian price of an item still carrying its 5e price. */
export function thesianPrice(price) {
  if (!price || typeof price !== "object" || !price.value || !price.denomination) return null;
  return convertPrice(price.value, price.denomination);
}

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * Build the HTML of one category page.
 * @param {Array<{name:string, uuid:string, price:object, thesian:object|null, rarity:string}>} rows
 * `thesian` is the price to show; `price` is the original 5e price (omit for items already in Thesian coins).
 */
export function renderTable(rows) {
  const sorted = [...rows].sort((a, b) => a.name.localeCompare(b.name));
  const showFiveE = sorted.some(r => r.price);
  const head = `<tr><th>Item</th><th>Thesian price</th>${showFiveE ? "<th>5e price</th>" : ""}<th>Rarity</th></tr>`;
  const body = sorted.map(r => {
    const name = r.uuid ? `@UUID[${r.uuid}]{${esc(r.name)}}` : esc(r.name);
    return `<tr><td>${name}</td><td>${formatPrice(r.thesian)}</td>${showFiveE ? `<td>${formatPrice(r.price)}</td>` : ""}<td>${esc(r.rarity || "")}</td></tr>`;
  }).join("");
  return `<table><thead>${head}</thead><tbody>${body}</tbody></table>`;
}

export const INTRO_HTML = `
<h2>Thesian coinage</h2>
<table>
<tr><th>Coin</th><th>Worth</th></tr>
<tr><td>1 sp</td><td>100 cp</td></tr>
<tr><td>1 gp</td><td>100 sp (10,000 cp)</td></tr>
<tr><td>1 pp</td><td>100 gp (1,000,000 cp)</td></tr>
</table>
<p>A price keeps its value in copper. A 5e price of 45 gp is 45 sp in Thesia, and 5e's 1 sp (10 cp) is 10 cp.
Items marked "—" have no listed price.</p>`;
