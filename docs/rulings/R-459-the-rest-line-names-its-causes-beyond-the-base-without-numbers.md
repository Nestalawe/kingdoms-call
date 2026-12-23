# R-459: The Rest line names its causes beyond the base, without numbers

- **Decided:** 2026-12-19, a maintainer
- **Status:** Confirmed
- **Source:** P1-23ab's question 9: the Rest line tells the HP healed but not what added to it beyond the base three tenths (Medical Arts, The Colossus, a rest discovery, the Iron Heart Talisman). How much should it name? Answer: its causes beyond the base, without numbers: "+10 HP, with The Colossus and the Iron Heart Talisman". The wage and physick lines name their one cause. The maintainer's answer of 19 December 2026.
- **Enforced by:** [`research-and-practice-orders-called-directly`](../../tests/unit/research-and-practice-orders-called-directly.test.ts), [`new-turn-war-academy-to-the-final-reconcile-called-directly`](../../tests/unit/new-turn-war-academy-to-the-final-reconcile-called-directly.test.ts), [`a-wage-raised-by-experience-names-the-skill-that-raised-it`](../../tests/unit/a-wage-raised-by-experience-names-the-skill-that-raised-it.test.ts)

A Rest line names what the heal held beyond the base, in the order it was added: Medical Arts, a title, a rest
discovery, an item the hero holds. It gives no number for each; Fellowship of the Table keeps its own line. A hero who
rests on the base alone reads no "with". The line of a wage raised by a skill's rise names the skill and its new level;
the line of a wound mended at the turn's end names the discoveries that mended it. Example: "Brennan the Grey rests and
recovers. +10 HP, with The Colossus and the Iron Heart Talisman (20/24)."; "💰 Sir Aldric's Melee 4 raises their wage to
5g/turn (was 4g/turn)."; "🌿 Physick Gardens and Royal Physicians: King Oswin's wounds knit. +7 HP (25/28)."
