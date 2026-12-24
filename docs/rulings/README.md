# Rulings

The maintainers' decisions about how the game works, one file each. **Read the ruling before changing a rule it covers**,
and don't "fix" something a ruling says is deliberate without a fresh ruling.

A ruling is a decision about the game players experience: combat, magic, movement, the economy, what a report
shows, who can read what. Not here: how we work (`CLAUDE.md`), the numbers bots are tuned with (code comments
beside the bot code), and [the decisions on how the work runs](../decisions/README.md).

## Status

- **Confirmed:** a maintainer decided it; the source says where.
- **Decided, not built:** a maintainer decided it, and the game doesn't do it yet. The file's **Note:** says
  "not yet built", and what is left. Building it is a row of [the backlog](../backlog/README.md); the pull request that
  builds it sets **Confirmed** and names its tests under **Enforced by**.
- **To confirm:** it's how the game works today, but the call was an agent's judgement, or the record doesn't say
  a maintainer made it.
- **Superseded:** a later ruling replaced it (the file names which). Kept as the record.
- **(open question)** in the index: the ruling stands, with one point the maintainers haven't settled, written under **Open:**
  in the file.

## The maintainers: confirming the list (once)

Read the index below, one file a topic. For each ruling, either it stands (say nothing), or tell us what's wrong.
The **To confirm** rows and the **open questions** come first. Your answers go into the files, in one pull request.

## Adding a ruling

**An answer becomes a ruling at once.** When a maintainer answers a question, the next pull request adds the ruling,
with the status **Decided, not built**, and takes the question out of
[the questions file](../questions-for-the-maintainers.md). Building it is a row of [the backlog](../backlog/README.md).
A pull request that adds a ruling and builds it too (a batch item a maintainer answered on the way) sets **Confirmed**
at once.

1. A new file `R-NNN-short-name.md`, the next number, in this shape:

   ```
   # R-NNN: <the rule, as a title>

   - **Decided:** <date>, a maintainer
   - **Status:** Decided, not built
   - **Source:** Question <N>: <the question, in one line>? Answer: <the answer>.
   - **Enforced by:** no test yet

   <the rule, in plain words, for a future agent>

   **Note:** Decided, not yet built.

   In the maintainer's words: "<the answer, if one was written>"
   ```

2. A row in its topic's file of [the index](#index) (one group only), in the order of its number. Each topic's file
   has a budget in `tests/the-docs-budgets.json` (a maintainer's answer, 23 December 2026); a pull request never
   raises it. A file that would outgrow its budget splits by sub-topic, in the pull request that adds the ruling (a
   maintainer's answer, 25 December 2026).
3. If it changes an earlier ruling, mark that one **Superseded** and name the new one in it.

The tests that hold a ruling are named in its own file, under **Enforced by**; the index doesn't repeat them.
`npm test`'s `rulings` check keeps the files and the index in step, checks that every test named under
**Enforced by** exists and runs in `npm test`, and that a ruling is **Decided, not built** exactly when its Note says
"not yet built".

## Sources

- **PR #N**: this repo's pull requests, from the cutover on 8 October 2026. A ruling from before the cutover cites
  PR #84 (P0-12), which recorded it here; its own text is the rule.
- **Decision D-NN**: a maintainer's answers, one line each in [the decisions](../decisions/README.md); the source
  gives the question in one line, then the answer.
- **Question N**: a question a maintainer answered, numbered in [the questions file](../questions-for-the-maintainers.md)'s
  series; the source gives the question in one line, then the answer.

## Index

One file a topic, each ruling in one group, each group in the order of its numbers. To find a ruling by its number,
search for it: `grep -l R-NNN docs/rulings/the-index-*.md`.

1. [The world: its making, its lairs and its guardians](the-index-the-world-its-making-its-lairs-and-its-guardians.md)
2. [Running games, and the rules' copies](the-index-running-games-and-the-rules-copies.md)
3. [The economy: tax, gold, wages and discoveries](the-index-the-economy-tax-gold-wages-and-discoveries.md)
4. [The armies: units, fleets, beasts and recruiting](the-index-the-armies-units-fleets-beasts-and-recruiting.md)
5. [Orders, movement and the sea](the-index-orders-movement-and-the-sea.md)
6. [The battles](the-index-the-battles.md)
7. [Fights between heroes](the-index-fights-between-heroes.md)
8. [The heroes: skills, health, death and raising](the-index-the-heroes-skills-health-death-and-raising.md)
9. [The spells and the items](the-index-the-spells-and-the-items.md)
10. [Sight, spying and what a realm knows](the-index-sight-spying-and-what-a-realm-knows.md)
11. [Diplomacy, the titles and a game's end](the-index-diplomacy-the-titles-and-a-games-end.md)
12. [The alignments and the races: what they share](the-index-the-alignments-and-the-races-what-they-share.md)
13. [The Good realms](the-index-the-good-realms.md)
14. [The Divine realms](the-index-the-divine-realms.md)
15. [The Evil realms](the-index-the-evil-realms.md)
16. [The Undead realms](the-index-the-undead-realms.md)
17. [The Druidic realms](the-index-the-druidic-realms.md)
18. [The Pagan realms](the-index-the-pagan-realms.md)
19. [The Neutral realms](the-index-the-neutral-realms.md)
20. [The computer realms](the-index-the-computer-realms.md)
21. [The words players read: reports, the order form and the rulebooks](the-index-the-words-players-read-reports-the-order-form-and-the-rulebooks.md)
22. [Accounts, the GMs, dispatches and the Hall of Fame](the-index-accounts-the-gms-dispatches-and-the-hall-of-fame.md)
