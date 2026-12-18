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
| B-40 | Three answers of the maintainers that decide play become rulings, each linked from the rows that build on it: answers 96 and 97 as one (where the books and the engine differ, which is the rule) and answer 134 (the GM's Statistics tab names each order as its row does) | The maintainers and agents: each rule the game follows has its ruling, so a fix that builds on one cites it | Phase 1 | Medium | – | ⬜ | | First: the rows below build on answers that have no ruling yet; a ruling comes first |
| P1-23i | [R-141](../rulings/R-141-illusory-terrain-fools-the-intelligence-report-and-the-order-forms-too.md): Illusory Terrain fools the intelligence report and the order forms too. Folds in KD-145. Waits for a maintainer's day on what a realm sees. | Players: the spell's false land shows everywhere the map shows it | Phase 1 | Small | ✓ | ⏸ | | |
| P1-23ab | [R-139](../rulings/R-139-the-rulebooks-footers-say-when-their-rules-last-changed.md): each rulebook's footer says when its rules last changed, from the history; touches `.github/` and needs staging. Folds in KD-123. | Players: each rulebook says when its rules last changed | Phase 1 | Medium | ✓ | ⬜ | | |
| P1-23ag | [R-155](../rulings/R-155-clairvoyance-finds-an-invisible-hero-and-a-spy-who-stays-loses-him.md): a spy who stays doesn't see what an invisible hero does once he has vanished (the spy's part; Clairvoyance already lands). Waits for a maintainer's day on what a realm sees | Players: Invisibility hides a hero from a spy who stays | Phase 1 | Small | ✓ | ⏸ | | |
| P1-23bp | [R-167](../rulings/R-167-the-spy-orders-odds-are-written-as-the-turn-gives-them.md)'s rest: the order form's odds for a Spy on a hero add the realm's spying discoveries, counted from the ground where the hero will spy; no report changes. The rest of P1-23at (#989) | Players: the form gives a Spy on a hero the turn's figure; nothing changes in play | Phase 1 | Small | – | ⬜ | | |
| B-27 | The words follow the engine, the part B-20 (#990) left: the rulebook's land shared between the races "as evenly as the map allows", as [R-018](../rulings/R-018-world-generation-guarantees.md) says (words only: the rulebook still says "exactly equally"); the words a turn saves into the realms' reports, as wording only ([a change's words](../architecture/making-a-change-the-six-kinds-and-the-plans-format.md#change)): the title cards of the Grand Marshal (the winner gains the loser's losses), the Loremaster (his own discoveries; the copy a met rival's, at random), the Archmage (items of any tier) and the Widowmaker (any kill by a named killer of another realm), and the Druidic Wonder's text (only the beasts in a hero's column); and the Wonders' texts by the engine, with a Wonders section in the rulebook. Its playtester notes are in its pull request | Players: the books say what the game does; nothing changes in play | Phase 1 | Medium | – | ⬜ | | |
| B-22 | The GM's Statistics tab names each order as its row does: 14 labels, "Send Item" for its own "Give item" ([R-447](../rulings/R-447-the-gms-statistics-tab-names-each-order-as-its-row-does.md), answer 134). A change the GM sees: its ruling and its notes for the GM are in its pull request | The GM: each order's bar is labelled with the order's own name | Phase 1 | Small | – | ⬜ | | After Run 3b moves the orders' rows into content |
| P1-23ay | [R-172](../rulings/R-172-a-company-under-the-host-leader-still-pays-at-least-1-gold.md): a company the Host-Leader leads still pays at least 1 gold. Folds in KD-155. | Players: the Host-Leader's cheapest companies cost 1 gold, not 0 | Phase 1 | Small | – | ⬜ | | |
| P1-23bd | [R-179](../rulings/R-179-only-your-own-realm-reads-your-heros-maximum-hp-falling-or-its-new-reckoning.md): only the hero's own realm reads his maximum HP falling outside a fight, or an old save's one-time new reckoning. Folds in KD-386 and KD-387. Waits for a maintainer's day on what a realm sees. | Players: rivals no longer read another realm's hero's maximum HP | Phase 1 | Small | ✓ | ⏸ | | |
| P1-23bg | [R-182](../rulings/R-182-what-a-realm-learns-of-another-realms-heroes-follows-the-maps-sight-rule.md): the Clairvoyance list, the realms met and the warnings follow the map's sight rule. Folds in KD-390. Waits for a maintainer's day on what a realm sees. | Players: a realm learns nothing of a hero its map never showed | Phase 1 | Medium | ✓ | ⏸ | | |
| B-45 | [R-237](../rulings/R-237-a-realms-bordering-provinces-are-those-its-map-draws-for-the-rulebook-and-the-computer-realms-too.md): the rulebook's Bordering line and the edge the computer realms plan with follow the map's bordering provinces (next to land held, or next to a province spied this turn), not land a hero merely stands on. Waits for a maintainer's day on what a realm sees | Players: the rulebook says what the map draws; the computer realms see no further than a player would, so their play changes (a balance report) | Phase 1 | Small | ✓ | ⏸ | | |
| B-53 | [R-433](../rulings/R-433-holy-wraths-melee-plus-2-is-always-2-higher-up-to-9.md): Holy wrath's Melee +2 is always 2 higher, up to 9, for a hero trained past 5 too; the books' and the line's words with it | Players: a Divine realm's best fighters feel Holy wrath | Phase 1 | Small | – | ⬜ | | |
| B-54 | [R-434](../rulings/R-434-a-quarry-the-hounds-of-god-catch-after-his-vanish-can-die-in-that-fight.md): a quarry the Hounds of God catch after his Vanish can die in that fight | Players: the Hounds' catch can end in a death | Phase 1 | Small | – | ⬜ | | |
| B-55 | [R-435](../rulings/R-435-the-last-rites-stop-the-iron-throne-too.md): the Iron Throne raises none of a battle's fallen on holy ground | Players: nothing rises from a battle on holy ground | Phase 1 | Small | – | ⬜ | | |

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
