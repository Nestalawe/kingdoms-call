# R-340: Blighted land is never cleansed and can't be consecrated

- **Decided:** 2026-12-13, a maintainer
- **Status:** Confirmed
- **Source:** Question 291 (B-09h's plan, 13 December 2026): can blighted land be cleansed or made holy? Answer: 1, never cleansed, and never consecrated.
- **Enforced by:** [`blight-the-land-an-undead-hero-blights-a-province-of-his-realm-for-good`](../../tests/unit/blight-the-land-an-undead-hero-blights-a-province-of-his-realm-for-good.test.ts)

The blight stays for good, whoever holds the province. The Consecrate order refuses a blighted province, with a line,
and a crusade's conquest of one is not consecrated. Every realm that sees the province sees its mark on the map: cracked earth
([R-517](R-517-blighted-land-shows-as-cracked-earth-over-its-hex-with-no-icon.md)).
Example: Esterhold takes Varn's Ford from Grimholt; Brother Osric may not consecrate it.

In the maintainer's words: "Go, as recommended"
