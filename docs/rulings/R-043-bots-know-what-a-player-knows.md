# R-043: Bots know only what a player in their seat could know

- **Decided:** 2026-09-24, a maintainer
- **Status:** Confirmed
- **Source:** DEV_LOG v2026.09.24-1126 §103 (a maintainer / bot review A5), v2026.09.24-0731 §84–85; what its seat knows when it plans, a maintainer's answers of 2026-12-04
- **Enforced by:** [`the-bots-plan-the-same-orders-whatever-their-realm-cannot-see-r-043-in-whole-bot-games`](../../tests/simulation/the-bots-plan-the-same-orders-whatever-their-realm-cannot-see-r-043-in-whole-bot-games.test.ts)

A bot plans from what a human in its seat would know: what its characters see, what it remembers seeing (six turns), a rival's skills only from spying (eight turns) or else an assumed ordinary profile, and lair odds from the same rumour bands a player reads. It never reads hidden state.

What its seat knows when it plans (a maintainer's answers of 2026-12-04; BOT-V1's rows make the bots follow them):
- **The world it plans from:** the world as the last turn ended, kept aside in memory as the turn begins and never
  saved. It doesn't see what the turn's own start changes: a war declared on it without warning this turn, it learns
  next turn, as its player would. One thing makes it know a little less than its player: what its realm learned only
  from a line of the last turn's report (a province a spy's line named, a battle it watched) counts as unseen.
- **A rival host it sees:** the size band its report gives, plus the companies its spies have shown it.
- **Races:** it knows a race only where its report shows one: the companies of a province it holds or has been to,
  and a rival hero it has seen. A host or a hero whose race its report doesn't show gets no kinship and no racial
  bonus in its reckoning.
- **Its memory:** its own choices, and what its reports showed, within the limits above. A maintainer would like the
  bots, ideally, to remember as a player can, who may reread every old report; that waits on what the state it implies
  would cost.

**Note:** The test's known list is empty: rows B-17g to k each fixed their read, the last being B-17h2. Reads the test doesn't vary stay open as known defects in [the bots' known defects](../backlog/known-defects-the-bots.md) and the sweeps' files. A wanderer's slip past a realm's watch is not kept for its computer realm: [R-448](R-448-a-wanderers-slip-past-a-realms-watch-is-not-kept-for-its-computer-realm.md). Every computer realm plans from its own view ([BOT-V1](../backlog/the-b-17-group-bot-v1-a-computer-realm-plans-from-its-realms-view.md), done). The same test checks, at each turn's plan, that a computer realm's view and the world its plan reads count its own garrisons and hosts alike (B-17cr), so the bots may read those counts from the view. What the test doesn't vary, a static test guards (B-17ck, `tests/static/the-bots-read-the-saved-game-only-where-a-computer-realms-input-is-made.test.ts`): it fails if a bots' file names the saved game, but those that make or feed a computer realm's input, or if anything but the plan's entry point, the bots' diplomacy and the turn's research choice ([R-240](R-240-a-computer-realm-picks-its-research-lead-from-its-own-input.md)) makes one.
