# R-203: A computer realm remembers a rival host's latest sighting only

- **Decided:** 2026-12-05, a maintainer
- **Status:** Confirmed
- **Source:** Question 200 (2026-12-05, #1016): should a computer realm remember rival hosts as a player's past reports do, or only its latest sighting? Answer: the latest sighting only, as built; the maintainer's answer of 5 December.
- **Enforced by:** no test yet

A computer realm's notes hold a seen rival hero's latest sighting (his place, his host's size and strength) for six
turns, not every past sighting a player could read in his old reports. This is within what
[R-043](R-043-bots-know-what-a-player-knows.md) allows a computer realm to know. A short history (the last few
sightings) waits until a row needs it, and would change the save's notes. Example: Lady Orsa's host is seen two turns
running, each nearer Tarn; Tarn's computer realm reads only where she stood last.

**Note:** Nothing changes: the bots already do this.
