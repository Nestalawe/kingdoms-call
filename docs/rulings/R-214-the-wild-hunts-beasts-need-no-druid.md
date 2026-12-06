# R-214: The Wild Hunt's beasts need no Druid

- **Decided:** 2026-12-05, a maintainer
- **Status:** Decided, not built
- **Source:** KD-602 (asked in a session on 5 December, after #1018): the rulebook says the Pagan Wild Hunt binds Creatures or Monsters without Druid, and the battles make them fight short of it: which is right? Answer: the rulebook; the beasts the Wild Hunt binds need no Druid, in the battles, the bots' estimate and the army card; the maintainer's answer of 5 December.
- **Enforced by:** no test yet

The Creatures and Monsters a Pagan realm binds with the Wild Hunt need no Druid while the rite holds them: the
rite is one of the waivers the rulebook lists beside the Druidic realm's, so no strength is lost to a shortfall, and
[R-036](R-036-druid-mastery.md)'s minimum for them is 0. The battles, the computer realms' estimate of a host's
strength and the army card all count them so. Example: Lady Brisa, a made-up
Pagan hero with Druid 0, binds two Manticore Prides at a ritual site and charges the province's guard. They fight at
full strength. Today the battle reads "Druid shortfall … 2× Manticore Pride −80%".

**Note:** Decided, not yet built. Left: the Druid check (`druIdPenaltyMult` and `druidLevelALeaderNeeds`) waives the
need for a beast the Wild Hunt holds; the bots' copy (`engine/bots/intel.ts`) and the army card's follow; a unit case
each first, and its balance report.
