# The backlog: the rulings to build

Part of the [Later](the-later-group-what-serves-a-later-outcome-or-waits.md) group of
[the backlog](README.md), in the same columns ([how to read a row](README.md#how-to-read-a-row)). Each ruling a maintainer decided and the game doesn't follow yet
(its status "Decided, not built") is a row of its own; the pull request that builds it sets the ruling to
**Confirmed** ([adding a ruling](../rulings/README.md#adding-a-ruling)). Placed in Later on one assumption: each is
decided, and the rulings come after the rebuild
([the default order](../ways-of-working/ordering-the-backlog-by-impact.md#3-compare-it-with-its-neighbours) a row is placed by). A static
test checks that each such ruling has its row
(`tests/static/the-backlogs-statuses-follow-their-pull-requests-and-each-ruling-to-build-has-a-row.test.ts`).

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| P1-23i | [R-141](../rulings/R-141-illusory-terrain-fools-the-intelligence-report-and-the-order-forms-too.md): Illusory Terrain fools the intelligence report and the order forms too. Folds in KD-145. | Players: the spell's false land shows everywhere the map shows it | Phase 1 | Small | ✓ | ⬜ | | |
| P1-23ab | [R-139](../rulings/R-139-the-rulebooks-footers-say-when-their-rules-last-changed.md): each rulebook's footer says when its rules last changed, from the history; touches `.github/` and needs staging. Folds in KD-123. | Players: each rulebook says when its rules last changed | Phase 1 | Medium | ✓ | ⬜ | | |
| P1-23ag | [R-155](../rulings/R-155-clairvoyance-finds-an-invisible-hero-and-a-spy-who-stays-loses-him.md): a spy who stays doesn't see what an invisible hero does once he has vanished (the spy's part; Clairvoyance already lands) | Players: Invisibility hides a hero from a spy who stays | Phase 1 | Small | ✓ | ⬜ | | |
| P1-23at | [R-167](../rulings/R-167-the-spy-orders-odds-are-written-as-the-turn-gives-them.md): the Spy order's odds written as the turn gives them. Folds in KD-027. Built but the form's figure for a Spy on a hero, which waits on question 195. | Players: the form, the note and the books give one figure; nothing changes in play | Phase 1 | Small | ✓ | ⏸ | #989 | |
| B-20 | The words follow the engine: the rulebook (`src/kingdoms-call-rules.html`) and the creed text say what the game does, by the maintainers' answers 87 to 92, 94 and 95 (2026-11-22, in #711): a hired hero keeps his alignment premium for life; the Neutral court's 2-3g by alignment, plus the skill premium; the sea's share (35%, the GM's choice from 20% to 80%) and the seas a home borders; the Spymaster's four acts; the Loremaster's own discoveries, a stolen one included; Divine Rest's ×1.5 (45%), the join screen's Divine box too (it says "twice as fast"); Garreth's sure skill (a ruling only); and answer 95's ten: the Grand Marshal's and the Sea Lord's merit, the Archmage's items, the Widowmaker's kills, a fallen hero's merit ×0.75, the Loremaster's copy, the Naturalist and the Beastmaster not stacking, the Druidic Wonder's text, and the book's lines on the court's wage, desertion and the tax floor; and by the answers of 2026-11-24 (Run 3's scoping, #756): ritual sites only when a Pagan realm plays, in most wild provinces but none from a creed's starting neighbour or the wild-country pass; a neutral guard hero in every unclaimed land province and guarded sea; the map line names Evil's starting neighbour too; the races evened out as [R-018](../rulings/R-018-world-generation-guarantees.md) says; R-018, the intro's open water tax of 1 and the two "at most 2 seas" comments by answer 89; "where the map allows" for the wild neighbour, the Legendary lair at home, the home's 60/30/10 band and the capitals 4 hexes apart; holy ground's fall (Undead 100%, Evil 50% a level, other creeds none); an Enslave victory lays Terror only under the Terror doctrine; Terror reaches the province and each one next to it; Enslave's 1g less tax for 3 turns; the Deathless March (skeletons alone, no line of retreat); the Wonders' texts by the engine, and a Wonders section in the rulebook; the Banner of Fellowship's 15 points; Consecrate where the king stands; the ritual site's creed from Perform Rite's row; Woodland Mastery for an Elven realm's Elven companies; the intro's race table "of their own race"; Raiders' Muster held at the turn's end; a war declared on an ally drops the pair to Neutral first ([R-044](../rulings/R-044-breaking-an-alliance.md)); a computer realm weighs each war, its grudge giving way at 5× its strength; a seized hero refuses a mastery spell too; and the Broker's words follow the turn ([R-190](../rulings/R-190-the-broker-reaches-as-the-turn-does.md)). Folds in KD-172. Its new rulings and its playtester notes are in its pull request. Nothing in T7 waits on it | Players: the books say what the game does; nothing changes in play | Phase 1 | Medium | – | ⬜ | | |
| B-21 | One shared test of "is this company undead" (its race, its skeletal flag or its type), which Control Undead and the Holy Symbol both ask (answer 126). A rule change: its ruling, its balance report, "What changes in play" and its playtester notes are in its own pull request | Players: Control Undead and the Holy Symbol agree on which companies are undead | Phase 1 | Small | – | ⬜ | | After T7, beside B-20 |
| B-22 | The GM's Statistics tab names each order as its row does: 14 labels, "Send Item" for its own "Give item" (answer 134). A change the GM sees: its ruling and its notes for the GM are in its pull request | The GM: each order's bar is labelled with the order's own name | Phase 1 | Small | – | ⬜ | | After B-21, and after Run 3b moves the orders' rows into content |
| P1-23ay | [R-172](../rulings/R-172-a-company-under-the-host-leader-still-pays-at-least-1-gold.md): a company the Host-Leader leads still pays at least 1 gold. Folds in KD-155. | Players: the Host-Leader's cheapest companies cost 1 gold, not 0 | Phase 1 | Small | ✓ | ⬜ | | |
| P1-23bd | [R-179](../rulings/R-179-only-your-own-realm-reads-your-heros-maximum-hp-falling-or-its-new-reckoning.md): only the hero's own realm reads his maximum HP falling outside a fight, or an old save's one-time new reckoning. Folds in KD-386 and KD-387. | Players: rivals no longer read another realm's hero's maximum HP | Phase 1 | Small | ✓ | ⬜ | | |
| P1-23bg | [R-182](../rulings/R-182-what-a-realm-learns-of-another-realms-heroes-follows-the-maps-sight-rule.md): the Clairvoyance list, the realms met and the warnings follow the map's sight rule. Folds in KD-390. | Players: a realm learns nothing of a hero its map never showed | Phase 1 | Medium | ✓ | ⬜ | | |

## The groups

### P1-23: the rulings tranche

A group, not a row ([how to read a row](README.md#how-to-read-a-row)): fix what the checks found, then what the
maintainers have ruled. Impact: the game does what its rulings say. Maintainer ✓. `KNOWN_BREACHES` is empty. Its rows
are in the table above and in [Later's first group](the-later-group-what-serves-a-later-outcome-or-waits.md#the-rulings-and-the-known-defects-after-the-rebuild);
its finished rows in the finished list ([part 1](finished-steps-p1-13-to-p1-25.md#p1-23), [part 2](finished-steps-p1-13-to-p1-25-part-2.md#p1-23-continued)). Planned on 1 November, its rulings
numbered on 15 November, for rows f to ab; its decisions in force:
- **One row a ruling.** Each is test first and fails first, carries its balance report with "What changes in play"
  and a `## For playtesters` section, and is not `refactor-only`.
- **Each row's pull request updates its ruling:** the "not yet built" note goes, the source names the pull request,
  and "Enforced by" names its tests.
- **The text rows (u to aa) reach running games:** each re-stamps its own items' saved descriptions from the
  catalogue in the save's upgrade, where the saved item's effect is the catalogue's. Row u adds the helper. The
  save's shape doesn't change, so there is no version step.
- **P1-23ab:** the build writes each footer from the history. Deploy's and staging's build jobs fetch the whole
  history; CI's stay shallow. Without git, the footer reads "Rules last changed: unknown".
