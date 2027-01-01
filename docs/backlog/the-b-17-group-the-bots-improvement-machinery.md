# The backlog: B-17, the bots' improvement machinery

Part of [the backlog](README.md), in the same columns ([how to read a row](README.md#how-to-read-a-row)): B-17's
group heading and its rows. BOT-V1 is done, its rows in
[their own file](the-b-17-group-bot-v1-a-computer-realm-plans-from-its-realms-view.md); the rows after it belong to Later's [ground for the redesign](the-later-group-what-serves-a-later-outcome-or-waits.md#the-ground-for-the-redesign).

## The groups

### B-17: the bots' improvement machinery

A group, not a row ([how to read a row](README.md#how-to-read-a-row)): one repeatable way to find what the bots do
badly, change them, and prove the change made them better, as [its requirements](../explorations/the-bots-improvement-machinery-its-intent-its-outcome-and-its-requirements.md)
say (the ids BOT-S1 and so on are theirs). Impact: the maintainers get a bot change judged better or worse on the same
seeds, and a balance verdict that holds because the bots play every alignment well. Outcome: the ground for the
redesign. Its plan (27 November) is in B-17a's pull request, #868; its decisions in force, a maintainer's answers of
28 November unless a line gives its own date:
- **The order:** Run A (B-17a to f, l, m, q, r, s) is done, and Run C's B-17n, p, t to ac and ao were built early
  as its overflow; their rows are in [the finished list](finished-steps-the-new-items-b-nn.md#b-17-the-bots-improvement-machinery).
  B-17ap (#896), Run B and Runs C and D are done too: the machinery works end to end. Next, BOT-V1 (its scoping done), then
  the rulings and the known defects (a maintainer's answer of
  3 December). A row that meets another known defect reports it, unless it can't be built without it (a
  maintainer's answer of 2 December). BOT-D and B-17an come after the tranche (a maintainer's answer of 2 December).
- **Each alignment ability's bot valuation lives in the bots,** in one table keyed by the ability (BOT-V5): content
  holds rules only.
- **BOT-S3's exceptions:** a set-up ability counts as used when the world is made with it; the Neutral mercenary
  discount stands in a named scenario, with its row, until the bots hire mercenaries; the Undead realm's 0% zeal is
  listed as "cannot act", its reason a maintainer's line.
- **The bots' reads beyond their realm's view are fixed now, in Run B,** each a fix with its balance report and
  BOT-S's figures; the ones found since are BOT-V1's fix rows (the reads its report shows as last seen, fixed by #1020).
- **The league seats an older bot by its weights file** (B-17ad2). The base commit's bots, packaged on their own,
  wait until after BOT-V1 and the door (B-17ad3): they run today, but not faithfully seat by seat (a maintainer's
  answer of 2 December).
- **The door comes first as a refactor** (B-17o1, B-17o2): the bots' orders go through it with the bots' own typed
  extension for what the order form can't say, so no game changes. Whether the bots should plan within the form's
  choices is decided later, by the league (B-17o3, B-17o4) (a maintainer's answer of 2 December).
- **BOT-V1 is a tranche of its own,** scoped once the loop works; the rules that read the bots' weights are
  fixed (#956, #968), `refactor-only`, since a tuned weights file mustn't change a rule (a maintainer's answer of
  2 December); the hunting rumours' saved lair rating is the rule's own (a maintainer's answer of 3 December).
- **How BOT-V1 runs** (a maintainer's answers of 4 December; what a computer realm may know is in
  [R-043](../rulings/R-043-bots-know-what-a-player-knows.md)): the realm's view moves into the engine
  (`src/engine/sight/`) first, `refactor-only`, so the bots can read it. Each fix that makes the bots read only what
  their realm sees is its own row, proven by the machinery (its balance report, BOT-S's figures and the quick league
  against the bots before it). Weaker play doesn't hold a fix back, since honesty comes before strength; only a
  competence bar that passed before and fails with the fix stops it for a maintainer. Building each realm's lines of the turn from its view (BOT-V8) is a tranche of its own,
  after BOT-V1.
- **How the competence bar judges a share, and a win share on its list:** a maintainer's answer of 3 December, in
  [the requirements](../explorations/the-bots-improvement-machinery-its-intent-its-outcome-and-its-requirements.md#bot-l-a-bot-per-seat-and-the-league)
  (A1, BOT-L4, BOT-W5), built by B-17ba. An alignment's win share isn't listed until a league fails it
  clearly, and the league's answer keeps its raised bar as #975 built it, with no figure printed beside
  "under 1 in 2,000" (a maintainer's answers of 3 December).
- **A spell cast with no hero named is aimed at its caster** from #895, right after Run A, so Run A's figures show
  the bots' spells on themselves starting to work.
- **A computer realm a human realm declares war on** bears a grudge against that realm from the next turn: it offers
  it no treaty again unless that realm grows far stronger than it, when it treats to survive until the gap narrows
  (the grudge's truce), and it goes to war on it only if its own war assessment says so (as built, #925;
  a maintainer's answer of 1 December).
- **A rival hero the bots know nothing of** counts as 20 hit points in their duel forecasts (as built, #927): the
  bots' judgement, not a rule (a maintainer's answer of 1 December).

Its known defects, each keeping its id and its row in [the bots' known defects](known-defects-the-bots.md), or, where
the assessment of 5 December gathered it, in a sweep's file ([Later](the-later-group-what-serves-a-later-outcome-or-waits.md#the-words-batch-and-the-sweeps)):
- the bots' copies of a rule that agree with it, made to ask the rule by B-17l and B-17m (the move
  reaches and the infiltration's reach differed, and are fixed by #950);
- the copies that differ from their rule, each a fix with its balance report: the bots' sea lift (fixed by #949) and
  their marches' reach (fixed by #950) with Run B; the bots' income, wage bill and battle estimate (fixed by B-33) after it.

BOT-V1's rows (each computer realm planning from its own view: the move, the fixes, the code's shape) are
[in their own file](the-b-17-group-bot-v1-a-computer-realm-plans-from-its-realms-view.md). BOT-P waits for B-07's tool
that reads players' games as totals only.

## Run B: the bots read only what their realm sees

Run B is done: each row changed how the bots play, in its own pull request with its balance report and BOT-S's
figures. Its rows are in [the finished list](finished-steps-the-new-items-b-nn-part-2.md#b-17-continued).

## Runs C and D, and the work by hand

Done end to end: the loop, the hunting rumours' lair rating (#968), the bar's "clearly" (#970), Claude's turn tools
(B-17aj, B-17ak1, B-17ak2), the league's outside seats (B-17ai), its one measure of how sure (#975), the tools' own
folders (B-17bb), the engine paths narrowed to what the matrix loads (B-17bc), and the skills that review the computer
realms' turns (B-17al) and play a realm (B-17am). Their rows are in
[the finished list](finished-steps-the-new-items-b-nn-part-2.md#b-17-continued).

## After Runs C and D

In Later's [ground for the redesign](the-later-group-what-serves-a-later-outcome-or-waits.md#the-ground-for-the-redesign),
after the tranche, as a maintainer answered on 2 December. BOT-V1 is done ([its file](the-b-17-group-bot-v1-a-computer-realm-plans-from-its-realms-view.md)).
Claude's turn tool takes a `--seat` option: B-28 below (a maintainer's answer of 4 December).

| Id | What | Impact | Outcome | Size | Maintainer ✓ | Status | PR | Why here |
|---|---|---|---|---|---|---|---|---|
| B-17ad3 | The base commit's bots packaged to take a seat in the league (BOT-L1's older bot), after BOT-V1 and B-17o2: today they run, but not faithfully seat by seat (a maintainer's answer of 2 December). A tool | The maintainers: a bot change judged against the bots as a commit had them, not only their weights | The ground for the redesign | Small | – | ⬜ | | After BOT-V1 and the door |
| B-17o3 | A bot's conditional searches (a search made only if a talk goes well) planned within what a player can send, instead of the bots' extension. A change in how the bots play, judged by the league, with its balance report and BOT-S's figures | The maintainers: the bots send only what a player could; players may see the bots take fewer lairs | The ground for the redesign | Small | – | ⬜ | | Judged by the league (a maintainer's answer of 2 December) |
| B-17o4 | A bot hero's battle plan names one school, as a player's does, instead of the engine's own plan with several. A change in how the bots play, judged by the league, with its balance report and BOT-S's figures | Players: a computer realm's heroes plan their battle magic by the rule a player's follow | The ground for the redesign | Small | – | ⬜ | | Judged by the league (a maintainer's answer of 2 December) |
| B-28 | A `--seat` option for `claude-turn`, so that Claude can play any realm of a seeded game, not only realm 0 of a scripted one, the other realms' bots seated by a weights file as the league seats them (a maintainer's answer of 4 December). A tool | The maintainers: Claude plays and records any realm of a seeded game | The ground for the redesign | Small | – | ⬜ | | A later run (a maintainer's answer of 4 December) |
| B-17an | The profile per alignment (BOT-S4), set against each alignment's flavour (BOT-D: Claude drafts it, the owner corrects it, answer 2). A tool. After BOT-D | The maintainers: aim 2 measured, alignment by alignment | The ground for the redesign | Small | – | ⬜ | | Last: it needs BOT-D, after Runs A to D (answer 2), and comes after the tranche (a maintainer's answer of 2 December) |
| B-69 | A computer realm's lair hunter plans his fight by the guardian: the bots' reading of their view gains a lair guardian's name and the weaknesses the realm has learnt (the player's report shows both), and his plan opens with the spell or the bow that bites, then blows. A change in how the bots play, with its balance report | Players: computer heroes win harder lairs, and lose fewer heroes in them | The ground for the redesign | Small | – | ⬜ | | Found on 31 December 2026 building B-68's second batch: the bots read a lair's grade only |
