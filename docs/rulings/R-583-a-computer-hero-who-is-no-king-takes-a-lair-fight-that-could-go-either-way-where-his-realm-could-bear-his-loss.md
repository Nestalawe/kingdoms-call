# R-583: A computer hero who is no king takes a lair fight that could go either way where his realm could bear his loss

- **Decided:** 2026-12-31, a maintainer
- **Status:** Confirmed
- **Source:** Question (B-68, 31 December 2026): May a computer hero, or a king, fight a guardian when the rumour says "it could go either way"? Answer: option 2, a hero who is no king, with a condition.
- **Enforced by:** [`a-computer-hero-who-is-no-king-takes-a-lair-fight-that-could-go-either-way-where-his-realm-could-bear-his-loss`](../../tests/unit/a-computer-hero-who-is-no-king-takes-a-lair-fight-that-could-go-either-way-where-his-realm-could-bear-his-loss.test.ts)

Hunting Rumours tells a hero his odds against a guardian in one of six lines. A computer hero searches a lair on "the
talk is confident" or better. A computer hero who is no king also searches on "it could go either way" or better, where
at least one of these holds:

1. Another hero of his realm, not its king, has beaten a guardian.
2. Another hero of his realm knows White magic, and the lair lies in the realm's own land. Resurrect raises a body only
   in the caster's own province, and the hero comes back without his items.
3. His realm's creed returns its fallen (Divine), the realm holds consecrated ground for him to rise on, and the
   lair's land is not blighted as the realm's map shows it (the return never reaches a hero slain on blighted land).

A computer realm's king never takes such a fight. The band is a weight of the bots' version
(`theRumourBandAHeroWhoseRealmCouldBearHisLossRisks`). The rules of lairs, rumours and guardians do not change, and
players' heroes are not touched.

Example: Lady Wren of a computer realm hears that the wight of the Barrow "could go either way". Sir Aldous of her realm
has cleared a wolf den, so she goes in. Were she her realm's only hunter, with no White mage and no holy ground behind
her, she would walk on.

In the maintainer's words: "2, but also only if the realm has at least one other hero who searches lairs, or has White mages who can resurrect the hero if he dies, or is the Divine realm and so the hero will resurrect automatically"
