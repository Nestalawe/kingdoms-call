# R-246: Mirror Image's caster concentrates and takes no action while it holds

- **Decided:** 2026-12-07, a maintainer
- **Status:** Confirmed
- **Source:** The batch of 7 December 2026, item 2: in a personal fight, may the caster of Mirror Image act while his image fights? Answer: no; he concentrates and takes no other action while the image holds, then the balance report is read; the maintainer's answer of 7 December.
- **Enforced by:** [`a-mirror-images-caster-takes-no-action-while-it-holds`](../../tests/unit/a-mirror-images-caster-takes-no-action-while-it-holds.test.ts)

Mirror Image is cast only in a personal fight (a lair, an encounter, a duel). While the image holds, its caster
takes no action of his own: no blow, no spell, no combat item, no flight. His foe fights the image, so the caster is
not struck either. When the image ends, by its rounds running out or by the foe seeing through it, the caster acts
again at once, that same round if his turn in it is still to come. Neutral guards and the computer realms' heroes
who cast it follow the same rule. This undoes the rebuild that freed the caster; if the balance report shows the
spell is never worth casting, its numbers are a follow-up for the maintainers. Example: the made-up mage Morwen
conjures her image against a Cave Troll; for its 3 rounds the troll strikes at the image while Morwen stands still.
