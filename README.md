# Thesian Coin Conversion (Foundry module)

Changes the 5e money system to base 100 and converts 5e prices to match.

| Coin | Worth |
|---|---|
| 1 sp | 100 cp |
| 1 gp | 100 sp (10,000 cp) |
| 1 pp | 100 gp (1,000,000 cp) |

Electrum is removed.

## How prices are converted
Taken from the "5E to Thesiea Converter" in your spreadsheet: **a price keeps its value in copper**.
5e's 1 gp is 100 cp, so it becomes 100 Thesia cp, which is 1 sp.

| 5e | Thesia |
|---|---|
| 5 cp | 5 cp |
| 5 sp | 50 cp |
| 15 gp (longsword) | 15 sp |
| 1,500 gp (full plate) | 15 gp |
| 1 pp | 10 sp |

A single price uses the biggest coin that divides it evenly, so nothing is ever rounded. Coin purses on actors are split into the fewest coins, as the spreadsheet does.

## Install
Copy this folder to `%LOCALAPPDATA%\FoundryVTT\Data\modules\thesian-coin-conversion`, restart Foundry, and enable it in your world. Needs Foundry v13 and dnd5e 5.0 or newer.

## Using it
- **Imports are automatic.** Items dragged or imported from any compendium (the SRD, Plutonium, other modules) are converted as they arrive. Items you make yourself are left alone, so type those in Thesia coins. Turn this off in the module settings.
- **Things already in your world:** Settings sidebar > "Thesian Coin Conversion: convert prices & coins". Each item or actor is marked once converted, so running it twice does nothing the second time.
- **Price guide:** Settings sidebar > "build price guide". Pick the item compendiums to include (the dnd5e ones are ticked by default). It creates a Journal Entry called "Thesian Price Guide" with a page per kind of item: Weapons & Ammunition, Armor & Shields, Wondrous & Magic Items, Tools, Mundane Gear, Trade Goods & Treasure, Vehicles. Each row shows the Thesian price next to the original 5e price, and links to the item. Run it again to rebuild. Right-click the journal in the sidebar and choose Export to Compendium to keep it in a compendium.
- **Back up your world first.**

## Tests
`node tests/convert.test.mjs` and `node tests/guide.test.mjs` check the conversion maths and the guide sorting.

## Not tested
The conversion maths is tested. The Foundry parts (currency setup, import hook, GM button) were written against the v13 / dnd5e 5.x APIs but have **not been run in Foundry yet**.
