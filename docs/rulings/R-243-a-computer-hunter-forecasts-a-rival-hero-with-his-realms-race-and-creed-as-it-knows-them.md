# R-243: A computer hunter forecasts a rival hero with his realm's race and creed as it knows them

- **Decided:** 2026-12-07, a maintainer
- **Status:** Confirmed
- **Source:** A fork found finishing BOT-V1 (7 December 2026, #1042): when a computer realm's hunter forecasts a duel
  against a rival realm's hero, what race and creed does it give him, which its report doesn't show? Answer: option 1,
  his realm's race and creed as the computer realm knows them: the creed as that realm's Diplomacy card shows it (none
  for a realm it has never met, as R-241), and the realm's race where its report shows it, else none.
- **Enforced by:** [`the-bots-hero-checks-read-the-world-as-the-last-turn-ended`](../../tests/unit/the-bots-hero-checks-read-the-world-as-the-last-turn-ended.test.ts)

A computer realm's hunter weighs each rival hero it could hunt by forecasting a duel against a copy of him made from
what its realm knows (the same copy serves its other duel forecasts: a hero's stance and a mastery challenge): his skills as its spies told them (else an assumed profile), the items it knows he carries, an
assumed number of hit points. His own race and creed are not in its report (only a hero of no realm shows his, as the
Hire list does), so the copy takes his realm's: the creed that realm's Diplomacy card shows once the two have met, none
for a realm never met ([R-241](R-241-a-computer-realm-gives-a-realm-it-never-met-no-creed.md)); and the realm's race
where its report shows it, none where it doesn't (no racial gift counts). This keeps the bots within [R-043](R-043-bots-know-what-a-player-knows.md). Example: Corwen, an Orc hero of the
made-up Saltreach realm, stands beside a computer hunter of Ostmark. Ostmark has met the Saltreach, whose card shows
"Good"; it forecasts the duel against a Good Corwen of no race, so his Orcish gifts surprise it, as they would a player.

**Note:** Built by #1042: the bots' copy of a rival realm's hero (`botAssumedChar`, `bots/strategy.ts`) takes his
realm's race and creed as the computer realm knows them (`theRaceOfARealmAsTheViewerKnowsIt`,
`theCreedOfARealmAsTheComputerRealmKnowsIt`, `bots/intel.ts`). A hero of no realm keeps his own, which his realm's
report shows.
