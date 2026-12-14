/**
 * Thesian Coin Conversion: pure conversion maths (no Foundry code in here, so it can be tested with plain Node).
 *
 * Rule, taken from the "5E to Thesiea Converter" in the GM's spreadsheet:
 * a price keeps its value in COPPER PIECES. 5e's copper is worth 1/100 of a 5e gold, so
 *   5e cp -> same number of Thesia cp
 *   5e sp -> x10 cp
 *   5e gp -> x100 cp  (= the same number of Thesia silver)
 *   5e pp -> x1000 cp (= 10x as many Thesia silver)
 * Thesia coins are base 100: 100 cp = 1 sp, 100 sp = 1 gp, 100 gp = 1 pp.
 */

/** Worth of one coin in 5e, in copper. (ep is 5e's electrum; Thesia has none.) */
export const FIVE_E_CP = { cp: 1, sp: 10, ep: 50, gp: 100, pp: 1000 };

/** Worth of one coin in Thesia, in copper. */
export const THESIA_CP = { cp: 1, sp: 100, gp: 10000, pp: 1000000 };

/** Largest first. */
const THESIA_ORDER = ["pp", "gp", "sp", "cp"];

/** Total copper worth of an amount of 5e coin. Rounded to whole copper. */
export function fiveECopper(value, denomination) {
  const each = FIVE_E_CP[denomination];
  if (each === undefined) throw new Error(`Unknown 5e coin: ${denomination}`);
  return Math.round(Number(value) * each);
}

/**
 * Turn a 5e price into a single-coin Thesia price, using the biggest coin that divides evenly
 * (so nothing is ever rounded). Example: 1500 gp -> 15 gp (Thesia), 2 gp -> 2 sp, 5 cp -> 5 cp.
 */
export function convertPrice(value, denomination) {
  const cp = fiveECopper(value, denomination);
  if (cp <= 0) return { value: 0, denomination: "gp" };
  for (const coin of THESIA_ORDER) {
    if (cp % THESIA_CP[coin] === 0) return { value: cp / THESIA_CP[coin], denomination: coin };
  }
  return { value: cp, denomination: "cp" };
}

/**
 * Turn a purse of 5e coins into a purse of Thesia coins, like the spreadsheet's converter:
 * the total is split into as few coins as possible.
 * @param {{pp?:number,gp?:number,ep?:number,sp?:number,cp?:number}} purse
 */
export function convertPurse(purse) {
  let cp = 0;
  for (const coin of Object.keys(FIVE_E_CP)) cp += fiveECopper(purse?.[coin] ?? 0, coin);
  const out = { pp: 0, gp: 0, ep: 0, sp: 0, cp: 0 };
  for (const coin of THESIA_ORDER) {
    out[coin] = Math.floor(cp / THESIA_CP[coin]);
    cp -= out[coin] * THESIA_CP[coin];
  }
  return out;
}
