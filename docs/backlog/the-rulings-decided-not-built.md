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
| B-60 | **Spread Dread may be ordered where Terror already grips** ([R-534](../rulings/R-534-spread-dread-may-be-ordered-where-terror-already-grips.md)). Today it is refused there. Waits on [question 447](../questions-for-the-maintainers.md): what the order lays. Test first, on the order's resolver; then the order form's hint, both rulebooks and the computer realms' use of the order. An engine change: it carries its balance report. | Evil players keep Terror on a province past its three turns by keeping a hero there. | – | Small | – | ⬜ | | |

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
