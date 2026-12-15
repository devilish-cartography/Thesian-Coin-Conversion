import { convertPrice, convertPurse } from "./convert.js";

const ID = "thesian-coin-conversion";
const FLAG = "converted"; // set on every item/actor we have converted, so nothing is converted twice

/* ---------- 1. The currency itself (base 100) ---------- */
Hooks.once("init", () => {
  game.settings.register(ID, "autoImport", {
    name: "THESIA.Settings.AutoImport.Name",
    hint: "THESIA.Settings.AutoImport.Hint",
    scope: "world",
    config: true,
    type: Boolean,
    default: true
  });

  const cur = CONFIG.DND5E?.currencies;
  if (!cur) return console.error(`${ID} | CONFIG.DND5E.currencies not found; is the dnd5e system active?`);
  // dnd5e's `conversion` is "how many of this coin make 1 gp" (5e: pp 0.1, sp 10, cp 100).
  cur.pp.conversion = 0.01;
  cur.gp.conversion = 1;
  cur.sp.conversion = 100;
  cur.cp.conversion = 10000;
  delete cur.ep; // Thesia has no electrum
  console.log(`${ID} | Currency set to base 100.`);
});

/* ---------- 2. Item prices ---------- */

/** The update that gives an item its Thesia price, or null if it can't or needn't be converted. */
function priceUpdate(itemData) {
  if (foundry.utils.getProperty(itemData, `flags.${ID}.${FLAG}`)) return null;
  const price = foundry.utils.getProperty(itemData, "system.price");
  // dnd5e 5.x stores { value, denomination }. Anything else (old numeric format) is left alone.
  if (!price || typeof price !== "object" || !("denomination" in price)) return null;
  const denom = price.denomination === "ep" ? "ep" : price.denomination;
  const next = convertPrice(price.value ?? 0, denom);
  return { "system.price.value": next.value, "system.price.denomination": next.denomination, [`flags.${ID}.${FLAG}`]: true };
}

// Items arriving from a compendium (SRD, Plutonium, module packs) get converted on the way in.
// Items made from scratch have no compendium source, so they are assumed to already be in Thesia prices.
Hooks.on("preCreateItem", (item, data, options, userId) => {
  if (userId !== game.user.id || !game.settings.get(ID, "autoImport")) return;
  const source = item._stats?.compendiumSource ?? item.flags?.core?.sourceId;
  if (!source || !String(source).startsWith("Compendium.")) return;
  const update = priceUpdate(item.toObject());
  if (update) item.updateSource(update);
});

/* ---------- 3. GM tool for things already in the world ---------- */
async function convertItems(items) {
  let n = 0;
  for (const item of items) {
    const update = priceUpdate(item.toObject());
    if (!update) continue;
    await item.update(update);
    n++;
  }
  return n;
}

async function convertCoins(actors) {
  let n = 0;
  for (const actor of actors) {
    if (actor.getFlag(ID, FLAG) || !actor.system?.currency) continue;
    await actor.update({ "system.currency": convertPurse(actor.system.currency), [`flags.${ID}.${FLAG}`]: true });
    n++;
  }
  return n;
}

async function openTool() {
  const { DialogV2 } = foundry.applications.api;
  const box = (name, key) => `<div class="form-group"><label><input type="checkbox" name="${name}" checked> ${game.i18n.localize(key)}</label></div>`;
  const content = `<p>${game.i18n.localize("THESIA.Tool.Intro")}</p>${box("world", "THESIA.Tool.WorldItems")}${box("actorItems", "THESIA.Tool.ActorItems")}${box("coins", "THESIA.Tool.ActorCoins")}`;
  const result = await DialogV2.prompt({
    window: { title: "THESIA.Tool.Title" },
    content,
    ok: { label: "THESIA.Tool.Run", callback: (event, button) => new foundry.applications.ux.FormDataExtended(button.form).object }
  }).catch(() => null);
  if (!result) return;
  let items = 0, actors = 0;
  if (result.world) items += await convertItems(game.items);
  if (result.actorItems) for (const a of game.actors) items += await convertItems(a.items);
  if (result.coins) actors += await convertCoins(game.actors);
  ui.notifications.info(game.i18n.format("THESIA.Tool.Done", { items, actors }));
}

Hooks.on("renderSettings", (app, html) => {
  if (!game.user.isGM) return;
  const root = html instanceof HTMLElement ? html : html[0];
  if (root.querySelector(".thesian-coin-conversion-tool")) return;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "thesian-coin-conversion-tool";
  btn.innerHTML = `<i class="fa-solid fa-coins"></i> ${game.i18n.localize("THESIA.Tool.Button")}`;
  btn.addEventListener("click", openTool);
  (root.querySelector("section.settings") ?? root).append(btn);
});

Hooks.once("ready", () => {
  game.modules.get(ID).api = { convertPrice, convertPurse, openTool };
});
