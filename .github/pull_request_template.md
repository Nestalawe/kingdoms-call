<!--
Title: "Batch YYYY-MM-DD: <a few items>" for a batch; for a backlog row, its id first, for example "[B-17cn] …" or
"[KD-NNN] …" (the form: docs/ways-of-working/who-does-what-the-roles-the-review-by-kind-and-the-owners-keys.md).
Write the top half for the maintainers, in game terms. Engineering detail goes in the lower sections.
Public repo: no live-game names, pasted report or dispatch text, account ids, emails or secrets, and
no description of security weaknesses (keep security fixes neutrally worded). What counts as one, and what is a
game-play defect written plainly instead: docs/ways-of-working/private-data-what-is-private-and-how-each-kind-is-handled.md,
"How each kind is handled", item 7. See CLAUDE.md.
Delete these comments, and any section that doesn't apply (write "None" rather than leaving it blank).
-->

## For playtesters

<!-- First, for any change players can notice: the playtester notes, written for players and ready for a maintainer
to paste as they are (docs/ways-of-working/writing-for-people-plain-language-and-the-playtester-notes.md, "The
playtester notes"). If players notice nothing, delete this section and say so, and why, in a line at the top of the
description, for example "Players notice nothing: only the tests change." -->

## What changed

<!-- One short paragraph per item, in game terms: what a player or the GM will notice.
For a batch: one commit per item, message "Item N: <short title>", in the same order as here. -->

**Item 1: …**

## What changes in play

<!-- For an engine change whose balance report isn't "no change" (CI posts the report as a comment). Write it for the
maintainers, in game terms: a few sentences on what players will notice, what got stronger or weaker, and anything surprising.
1. Predict first, before running the matrix: from the item alone, write what it should change.
2. Then write this section from the prediction, the report's first differences and slices, and a named scenario's
   figures for the rule's direct effect (`npm run balance -- <scenario>`, tests/balance/scenarios/; add one if none fits).
3. A reshape (only the order of the dice changes) says "Expected: no meaningful change", and the report must agree.
Delete this section for a change that isn't to the engine, or whose report is "no change". -->

Expected: …

### Not expected

<!-- Anything that moved but wasn't predicted. Write "Nothing" if nothing did. -->

## Rulings

<!-- Needed: the question, in the shape of docs/questions-for-the-maintainers.md ("How a question is written and kept").
Recorded: the new docs/rulings/R-NNN-name.md file(s) in this PR, the ruling in the maintainer's words, and the test that enforces it. -->

None.

## Staging

<!-- One line: "Needed / not needed, because …" (docs/staging.md, "When a change needs staging").
If needed: a numbered checklist a maintainer can follow without reading code: which game, which screen, what
to do, what to see. If not: which tests or proofs below cover the risks staging would have closed. -->

Not needed, because …

---

## Tests

<!-- For each new or changed test: its level (0 static, 1 unit, 1d database unit, db access layer,
2 scenario, 3 simulation, 4 page: tests/README.md, "The levels"), why a lower level wouldn't do,
and the proof that it fails without this change (on main, or against a copy via KC_SITE).
Or say "refactor-only": new tests pass before and after. -->

| Test | Level | Why not lower | Fails without this change? |
|---|---|---|---|
| | | | |

`npm test`: <!-- paste the summary lines, e.g. "Tests  158 passed (158)" and the "Seed … · Node …" line under it -->

## Database

<!-- None, or: the exact SQL; its rollback SQL; and, in plain words, what the owner is approving.
A PR changes the database OR the site, never both (supabase/README.md, "Database and site changes go
separately"). Answer whichever applies:
- Migration PR: does the live site work with it applied? (No access-rule test of what the game needs was
  loosened or removed.)
- Site PR using a new table or column: does it cope while that's missing? Name the test that hides it. -->

None.

## Checklist

- [ ] Needs a maintainer's look? If so, the description's first lines say so, after a Stacked-on line if there is one (when: "Dangerous paths" in `CLAUDE.md`).
- [ ] Updates the home of each fact it changes? (A step's PR its backlog row; see "Where documentation goes" in `CLAUDE.md`.)
- [ ] Rule changes are mirrored everywhere the rule is restated (engine, player portal, rulebooks).
- [ ] `docs/ARCHITECTURE.md` / `docs/traps.md` / `CLAUDE.md` updated, if this makes them wrong.
