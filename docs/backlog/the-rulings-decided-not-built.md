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
| B-58 | **Heroes who attack defenders with no commander in one phase fight as one host** ([R-524](../rulings/R-524-heroes-who-attack-defenders-with-no-commander-in-one-phase-fight-as-one-host.md)). Today each hero fights such defenders alone, in turn; against a chieftain they join. Test first, in the battle on arrival of the move order. An engine change: it carries its balance report. | Players who send two heroes into a guarded sea or a province of Creatures or Monsters win battles they now lose one hero at a time; in new worlds that is every such province (R-521). | – | Small | – | ⬜ | | |
| KD-763 | **A host whose hero has fallen storms the garrison too** ([R-546](../rulings/R-546-a-host-whose-hero-has-fallen-storms-the-garrison-too.md)). In `resolveStalledBattles` (`src/engine/battle/stalled-battles-and-beaten-guards.ts`) the lone host's path storms a garrison only for a living hero. An engine change: its balance report. | Players no longer lose a garrisoned province with no fight to a host whose hero is dead. | – | Small | – | ⬜ | | The battles and hosts batch: a province changes hands with no fight |
| KD-765 | **A hero who joins a friend's assault passes every check of his own Move** ([R-549](../rulings/R-549-a-hero-who-joins-a-friends-assault-passes-every-check-of-his-own-move.md)). In the Move order's two joins (`src/engine/orders/move-order-marches-voyages-and-battles-on-arrival.ts`) ask his points, the sea, the border and the battle lock; and take him off his own province's list, not the mover's. An engine change: its balance report. | Players' heroes can no longer be swept into an assault with no movement points left, or across a border closed to them. | – | Medium | – | ⬜ | | The battles and hosts batch: joining goes round the movement rules |
| KD-782 | **A Challenge counts a hero's full Melee** ([R-554](../rulings/R-554-a-challenge-counts-a-heros-full-melee-as-a-duel-does.md)). `resolveChallengeOrder` scores by the capped `melee`, not `meleeRaw`, which a duel reads. Archery is scored beside it by the capped level too: the plan says which it reads, and asks if in doubt. An engine change: its balance report. | Players' heroes of Melee 6 and more win the Challenges their training earned. | – | Small | – | ⬜ | | The battles and hosts batch: the same fights as B-65 |
| KD-775 | **A captive's Wild Hunt beasts return to the wild** ([R-545](../rulings/R-545-a-captives-wild-hunt-beasts-return-to-the-wild-too.md)). `aCaptivesHostFallsBack` keeps them (`src/engine/heroes/ransom-a-hero-taken-captive-and-his-host-sent-home.ts`). Also read whether a slain hero's host kept in a contested province keeps its beasts, which R-440 forbids. An engine change: its balance report. | No realm keeps bound beasts for good because their hero was captured. | – | Small | – | ⬜ | | The battles and hosts batch: the last of the hosts |
| B-66 | **The Wild Hunt binds no beast from blighted land** ([R-550](../rulings/R-550-no-beast-is-bound-from-blighted-wild-land.md)). The order, the order form's list, the computer realms and the rulebooks. An engine change: its balance report. | Pagan players can no longer bind beasts where the books say blighted land raises none. | – | Small | – | ⬜ | | The sight, Terror and small fixes batch: a rule the books already suggest |
| KD-785 | **Illusory Terrain never fools the caster's allies** ([R-555](../rulings/R-555-illusory-terrain-never-fools-an-ally-of-the-caster.md)). The sight fools every realm but the caster's (`src/engine/sight/what-each-realm-may-see-of-the-world.ts`). | An ally's map and order forms show the true land, as the spell's text says. | – | Small | ✓ | ⬜ | | The sight, Terror and small fixes batch: who sees what, with B-67 |
| B-67 | **Terror on the map: who sees it, and a skull for each stack in its realm's colour** ([R-551](../rulings/R-551-an-evil-realm-sees-another-evil-realms-terror-only-where-it-sees-the-province-in-skulls-of-that-realms-colour.md)). The sight, the report, the map and its key, the rulebooks; the computer realms' forecast of the tribute still counts their own Terror everywhere. A picture of the most crowded hexes goes to a maintainer first. Its balance report: Evil computer realms see less. | Evil players no longer see a rival's Terror on land they can't see, and every player reads the stacks, and whose they are, at a glance. | – | Medium | ✓ | ⬜ | | The sight, Terror and small fixes batch: after KD-785, whose file it shares |
| KD-918 | **A hero who changes realms holding his title: both realms are told** ([R-556](../rulings/R-556-when-a-hero-changes-realms-holding-his-title-both-realms-are-told.md)). In `src/engine/titles/title-intel-for-each-holder-and-the-titles-won-and-lost-this-turn.ts`, a direct test pins today's silence. The same function's one `catch` covers both sets of titles: if the minor titles' reckoning throws, the Imperial Titles' holders are dropped too. | Two realms' reports name a title that changed hands, which neither names now; rare. | – | Small | – | ⬜ | | The sight, Terror and small fixes batch: rare, and only the report |
| KD-231 | **Under the Embalmers no grave rots** ([R-552](../rulings/R-552-under-the-embalmers-a-grave-never-rots.md)). The new turn's second part keeps a grave on `kcRng() > decay`, so a die of exactly 0 rots it at a rate of 0. The die is still rolled, so no later roll moves. | Almost never noticed: one value of the die. | – | Small | – | ⬜ | | The sight, Terror and small fixes batch: the rarest, last |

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
