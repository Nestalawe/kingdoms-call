# R-518: A blighted province's popup and its line in Your Provinces say what it pays

- **Decided:** 2026-12-26, a maintainer
- **Status:** Confirmed
- **Source:** The batch "the report and the map" (26 December 2026), item 14: the map's popup of a blighted province should show the 1g it pays, and say the land is blighted. The plan's question: should an Undead owner read Grave Goods there too? Answer: yes.
- **Enforced by:** [`the-player-portals-map-hero-order-and-icons-on-the-values-handed-them`](../../tests/page/the-player-portals-map-hero-order-and-icons-on-the-values-handed-them.test.ts), [`the-player-portals-report-screen-on-the-values-handed-it`](../../tests/page/the-player-portals-report-screen-on-the-values-handed-it.test.ts)

Blighted land pays 1g tax a turn ([R-339](R-339-blighted-land-pays-one-tax-whatever-would-add-to-it.md)). The map's
popup of a realm's own blighted province shows that 1g, not the tax the province paid before, with a line: "Blighted
land: it pays 1g tax a turn, whatever it paid before". For an Undead realm the line goes on with its Grave Goods:
"and 5g Grave Goods each Early Winter (6g in all)". The report's Your Provinces list reads the same way: "Tax: 1g/turn
(blighted land)", and the Grave Goods for an Undead realm. The popup of any other blighted province a realm sees this
turn or borders has the line "Blighted land". Both figures are read from the rules' rows, never written on the page.
The realm's tax income and its ledger were already right, and don't change.

Example: Grimholt (Undead) blights Varn's Ford, which paid 9g. Its popup reads "Forest · 1g/turn · Your province" and
"Blighted land: it pays 1g tax a turn, whatever it paid before, and 5g Grave Goods each Early Winter (6g in all)".
Esterhold, which borders it, reads "Blighted land" in its popup.

In the maintainer's words: "the pop up windows from hovering over provinces on the map should show the base income
(i.e. 1g) from blighted provinces"
