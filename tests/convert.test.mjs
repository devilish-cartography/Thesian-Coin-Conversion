import assert from "node:assert/strict";
import { convertPrice, convertPurse } from "../scripts/convert.js";

const eq = (v, d, ev, ed) => assert.deepEqual(convertPrice(v, d), { value: ev, denomination: ed }, `${v} ${d}`);

// The spreadsheet's own example: 5e 50 gp -> 50 sp.
eq(50, "gp", 50, "sp");
// Well-known 5e prices.
eq(15, "gp", 15, "sp");      // longsword
eq(2, "gp", 2, "sp");        // dagger
eq(1500, "gp", 15, "gp");    // full plate
eq(5, "sp", 50, "cp");       // 5e silver is worth 10 cp
eq(1, "cp", 1, "cp");
eq(5, "cp", 5, "cp");        // arrows
eq(1, "pp", 10, "sp");
eq(100, "pp", 10, "gp");
eq(1000, "pp", 1, "pp");     // 1,000,000 cp
eq(0, "gp", 0, "gp");
eq(1, "ep", 50, "cp");

// Purse: spreadsheet breaks totals into the fewest coins.
assert.deepEqual(convertPurse({ gp: 50 }), { pp: 0, gp: 0, ep: 0, sp: 50, cp: 0 });
assert.deepEqual(convertPurse({ gp: 15000, sp: 7, cp: 3 }), { pp: 1, gp: 50, ep: 0, sp: 0, cp: 73 });
assert.deepEqual(convertPurse({ pp: 1, ep: 1 }), { pp: 0, gp: 0, ep: 0, sp: 10, cp: 50 });

console.log("All conversion tests passed.");
