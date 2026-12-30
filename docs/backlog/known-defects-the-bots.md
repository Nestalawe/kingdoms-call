# The backlog: known defects in the bots

Part of the [Not yet assessed](README.md#not-yet-assessed) group of [the backlog](README.md), in the same columns
([how to read a row](README.md#how-to-read-a-row)). Each row is a known defect as it was recorded, not checked again
against `main`: whoever works it checks it first. It moves to Next or Later once its impact is assessed, and the pull
request that fixes it deletes the row.

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| KD-961 | **The Pagan computer realms call the mist in about 4 games in 10, under the competence bar's half** (found by a full league of 2,240 games on 30 December 2026: 144 of 360 normal games and 154 of 360 hostile ones, 99% ranges 33.3 to 47.0 and 36.0 to 49.0 in 100). The turns a king missed are mended: in 72 seeded games he let 33 of 171 turns with an attack under a possible mist go by, and now 6 of 182, none with a phase to spare before the attack. The share hardly moves (39 of the 72, now 40), for the rest never have such an attack: 17 never hold a woken site, 9 are never at war while they hold one, and 6 attack nobody at war or only elsewhere. Drawing their hosts to ritual sites, tried in the same games, gives 40 too. Waits for question 451: when he may call it, and its bar | The league's bar fails on this figure; players notice nothing | – | – | – | ⏸ | | |
| KD-965 | **A computer hero who walks away to cast counts the aura of a comrade he leaves** (found by reading the code while mending how the bots count an item's level in a school, 30 December 2026). A comrade's Crown of Command and the like lend a level only to those who stand with him, but a hero who walks to another province to bless, or to another cast, plans as if it went with him: he may plan one cast too many there, which fails. Example: Lady Maren stands beside the crowned King Aldric and walks off to bless Fernholm twice, though alone she may cast once. A walk to infiltrate, and to raise the dead, counts the hero alone | Not yet assessed | – | – | – | ⬜ | | |
