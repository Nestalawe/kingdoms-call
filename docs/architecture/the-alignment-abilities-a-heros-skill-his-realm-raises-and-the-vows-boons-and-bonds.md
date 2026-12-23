# The alignment abilities: a hero's skill his realm raises, and the vows' boons and bonds

A part of [the alignment abilities' registry](the-alignment-abilities-registry-its-stages-and-how-to-add-an-ability.md)
(B-09b): the abilities that make a hero count a skill levels higher, and the five vows a Good hero swears (Swear a Vow),
each vow a row of its own whose boon and bond act at the stages below.

## A hero's skill as his realm's alignment raises it

Effects in `alignment-abilities/a-heros-skill-as-his-realms-alignment-raises-it.ts`; the vows' bonds in
`alignment-abilities/the-bonds-of-the-vows-the-orders-a-sworn-hero-may-not-give.ts`; the Vow of Mercy's boon in
`alignment-abilities/a-sworn-heros-vow-tends-his-province-at-the-turns-end.ts`; the Vow of the Banner's in
`alignment-abilities/the-other-battle-factors-of-a-realms-alignment.ts`.

| Stage | Its ability | Where it is asked, and what it gives |
|---|---|---|
| `aHerosStanding`: **a realm's alignment raises the level a hero's skill counts at** | Good's alignment skill (`good-alignment-skill`: Tactical, one level, from one trained level), Divine's (`divine-alignment-skill`: White Magic, the same) and Undead's (`undead-alignment-skill`: Necromancy, the same, R-330) and Druidic's (`druidic-alignment-skill`: Druid, the same, to 9, its masteries too, R-356) and Pagan's (`pagan-alignment-skill`: Explorer, the same, R-385) and Neutral's (`neutral-alignment-skill`: Sage, the same, B-09k) and Neutral's Guilds (`guilds`: Spy and Thief, the same, R-399); a hero who serves no realm gets none (R-260); Undead's barrows (`barrows-strengthen-the-necromancers`: Necromancy, a level a barrow held, R-335, handed `theBarrowsARealmHolds`); Fellowship of the Table (`fellowship-of-the-table`: in a battle, one level of Tactical for each companion trained in it, R-267; against a lair's guardians, half his best companion's Melee, rounded up, R-270); the Vow of the Quest's boon (`the-vow-of-the-quest`: Melee and Archery, 2 levels, against a lair's guardians, for the hero who holds it); the Vow of the Champion's (`the-vow-of-the-champion`: the same, in personal combat outside a battle's duel); the Vow of the Lore's (`the-vow-of-the-lore`: each magic school and Sage he has a level in, one level, in any situation) | `skillBonusBreakdown`, so `effStat` (battles, duels, lairs, a spell's cast chance, research) and the report's effective skills (`skillEff`'s `rules`, which the order form's `effMagicLvl` reads); the levels, added. In a battle (`'in a battle'`: each battle's Tactical, `commandScore`, the Curse's choice) it is handed his companions' trained levels (`theCompanionsOfAHero`, the relations its 6th argument) |
| `aHerosStanding`: **a realm's alignment multiplies the chance a hero's skill rises** | Neutral's Guilds (`guilds`: ×2 for Spy and Thief, R-399) | `trySkillGain` (within its cap) and `resolvePracticeSkillOrder`, for a hero who serves a realm; the player portal's practice note reads the same row; the factors, multiplied, 1 for none |
| `aHerosStanding`: **a sworn hero's bond forbids him spells in a fight** | the Vow of the Champion's bond | `pcCharCombatant`, handed his vow and the fight's situation (`doesASwornHerosBondForbidHimSpellsInTheFight`): the fighter's `theVowThatForbidsHisSpells`; `pcAct` turns a spell's round into an attack, with a line saying so |
| `orderOutcome`: **a sworn hero's bond cuts the gold he wins from a lair** | the Vow of the Quest's bond (half) | `resolveSearchLairOrder`, after the discoveries add theirs, handed his vow (`theShareOfALairsGoldASwornHerosBondLetsHimKeep`); the share he keeps, rounded down, or null |
| `turnEnd`: **a sworn hero's vow tends his province at the turn's end** | the Vow of Mercy's boon (half his full HP, the Terror and the plague) | after the phases, after the White masters' healing, for each living hero who holds a vow, handed his vow and his realm's alignment (`theTendingASwornHerosVowGivesHisProvince`, R-260); the turn heals each wounded hero there of his realm or its allies ([R-266](../rulings/R-266-the-vow-of-mercy-heals-the-heroes-of-his-realm-and-its-allies.md)), rounded up, lifts the province's Terror and this turn's plague, and writes a line each |
| `strength`: **a sworn commander's vow strengthens his host attacking outside his realm's land** | the Vow of the Banner's boon (×1.5) | both battles, for the attacker's living commander when the province's owner is not his realm, handed his vow (`theFactorASwornCommandersVowStrengthensHisAttackBy`); the factor among the attacker's whole-force factors (the ladder's "Vow of the Banner"), and a line saying so |

The runner (`theLevelsARealmsAlignmentRaisesAHerosSkillBy`) is handed the alignment of the realm the hero serves
([R-260](../rulings/R-260-a-good-hero-is-every-hero-serving-a-good-realm.md): `theAlignmentOfTheRealmAHeroServes`, none
for a hero of no realm; every caller of `skillBonusBreakdown` and `effSkillOf` passes it) and a fact for the skill:
its key, his trained level, the situation it is read in (`TheSituationAHerosSkillIsReadIn`: `'any'`, against a
lair's guardians, or in personal combat outside a battle's duel) and the vow he holds. `skillBonusBreakdown`,
`effSkillOf` and `effStat` read it in `'any'` unless the caller names one; `pcCharCombatant` is handed the fight's
(a lair's at `resolveEncounter` and the lair odds, outside a battle's duel at an Encounter, a Challenge, a pursuit and
an ambush, `'any'` at a battle's duel), and a fight where a vow lifts his Melee or Archery opens with a line saying so. The levels
go to `theLevelAHerosSkillCountsAt` (`rules-on-plain-values/`, which the player portal shares) as its last argument,
added as an item's bonus is, within the skill's ceiling
([R-261](../rulings/R-261-a-skill-that-counts-levels-higher-counts-as-an-items-bonus-does.md)); the trained level stays,
so no mastery comes of them. The character card shows them as a source of kind `'alignment'`. The trained level
`skillBonusBreakdown` starts from is the one the King's Arm leaves him
(`theTrainedLevelAHeroCounts`, `rules-on-plain-values/the-kings-arm-…ts`; Lend the King's Arm,
[R-273](../rulings/R-273-a-hero-lent-the-kings-arm-counts-the-kings-trained-level-and-the-king-counts-none-to-the-turns-end.md),
[R-473](../rulings/R-473-a-hero-lent-the-kings-arm-adds-the-kings-trained-level-to-his-own-up-to-nine.md)):
his own level and the king's added in a skill lent him, up to 9; 0 in one a king lent; else the save's `skills`. The order writes the lend on both
heroes (`_theKingsArm`, `_theArmHeLent`, each stamped with its turn) and the new turn's first stage takes it away; the
save's `skills` never change. Every other rule that reads a skill's level for its effect reads the lent one too:
`skillLevel` (`titles/perks.ts`: research, a spell's level, an espionage or war order's power) and `theSkillsAHeroCounts` (a spy's watch, the order heroes act in). A hero's masteries and passive
perks read the lent sum too, the king who lent it his own (`theTrainedLevelAMasteryReads`, `perkTier`,
[R-474](../rulings/R-474-a-lent-skill-opens-a-heros-passive-mastery-perks-and-never-a-mastery-order.md)); the
mastery-gated orders read the save's level (`theTrainedLevelTheSaveHolds`), and so do the things a hero
is rather than does: his maximum HP from the discoveries, his wage, his fame, the titles' measures. A vow's boon is a row of
its own (`theVowItIsTheBoonAndBondOf`, `theSkillsItRaises`), an effect at this stage that reads the situation and his
vow; its bond, where it is no refusal of an order, is a stage handed the vow alone.

A bond that holds a hero to a duel stance (the Vow of the Banner's Challenge) is no stage: its row's
`theDuelStanceItsBondHoldsHimTo`, read by `theDuelStanceAVowsBondHoldsAHeroTo` (`rules-on-plain-values/`, which the
player portal shares), so the engine's `duelStanceOf` (the duel before a battle, the bots' refusal of a chieftain, a
caught thief's brawl) and the order form's duel stance agree.

A bond that forbids a hero to lead companies (the Vow of Mercy's) is its row's `theBondForbidsHimToLeadCompanies`, read
by `theVowWhoseBondForbidsAHeroToLeadCompanies` (`rules-on-plain-values/`) wherever companies would come to him: the
bonds table refuses his own Recruit Armies to his column and his Pick Up Army; Recruit Armies refuses a comrade's
recruit to him (or a recruit that would fall back to him); Leave/Transfer Army refuses a hand-over to him; a spared
coward's host passes him over, with a line; Swear a Vow refuses the vow while he leads any; and the bots never swear it
for their king or a hero who leads companies. A garrison rallies only to a defender who leads companies, so it never
reaches him.

A bond that lets no skill of his rise but those its boon raises (the Vow of the Lore's) is its row's
`theBondLetsNoOtherSkillRise`, read by `theVowWhoseBondForbidsASkillToRise` (`rules-on-plain-values/`): the bonds
table refuses his Practice of any other skill, and `resolvePendingSkillGain` loses the phase's drawn rise of one, with a
line ("a sworn hero's bond holds back a skill's rise"), the phase's one rise spent.

## A hero's companions

Fellowship of the Table (B-09c1) gives a Good hero something for each companion beside him. Who is a companion is one
helper, `theCompanionsOfAHero`
(`rules-on-plain-values/a-heros-companions-the-other-living-heroes-of-his-realm-and-its-allies-in-his-province.ts`):
the other living heroes in his province who serve his realm or a realm allied to it, in the order the heroes stand; never himself, never a hero of a
realm at peace or at war with his, nor a wanderer
([R-268](../rulings/R-268-a-good-heros-companions-are-the-other-living-heroes-of-his-realm-and-its-allies-beside-him.md)).
It reads plain values (the heroes and the relations, as a save holds them), so `skillBonusBreakdown`'s `chars`, the
report and the bots ask it alike; a reader holding the turn asks `theCompanionsOfAHeroAsTheTurnStands`
(`realms/relations-and-captures.ts`, beside `areAllied`). It names no alignment: what companions give is a stage's. A battle's Tactical is `aHerosStanding`'s ('in a battle'); a hero struck down by another hero is carried off by
the fate stage "a realm's alignment carries a hero struck down off the field", which `handleHeroDeath` asks after Battlefield
Surgery's roll
([R-269](../rulings/R-269-every-fight-between-two-heroes-counts-for-fellowship-and-the-hero-carried-off-loses-one-magic-item.md)).
Against a lair's guardians the skill's reader hands the rules each companion's level as he counts it anywhere
(`theEffectiveLevelsOfHisCompanions`: read in 'any', which asks no companion again, so it never loops); a copy of a hero
that Hunting Rumours' odds fight with marks the hero it stands for (`_theHeroItStandsFor`), never its own companion.
What the companions add, apart from the hero's own rules (a vow's line, the search's line), is
`theLevelsAHerosCompanionsAddToHisSkill` (`heroes/skills-and-hp.ts`): his skill there, less as it counts with none. A Rest beside a companion is the
order-outcome stage "a realm's alignment multiplies a rest's whole heal" (`resolveRestOrder`,
[R-271](../rulings/R-271-a-good-heros-rest-with-a-companion-heals-double-the-whole-heal-after-every-other-raise.md)).

## A crusade's heroes: the Hounds of God and Holy wrath (B-09e)

While a Divine realm crusades against a realm it is at war with (`doesTheRealmCrusadeAgainst`), every hero serving it
([R-299](../rulings/R-299-a-divine-hero-for-the-crusades-abilities-is-every-hero-serving-the-divine-realm.md)) gains
its rows, in `alignment-abilities/the-hounds-of-god-and-holy-wrath-a-crusading-divine-realms-heroes-against-its-foes.ts`.
The Hounds of God are `aHerosStanding`'s "a realm's alignment lets its hero always catch his quarry", handed whether
the hunter's realm crusades against the quarry's: `theHoundsOfGodRunHimDown` (`heroes/pursuits-and-the-catch-roll.ts`)
asks it for `pursuitCatchChance` (100; the die is still drawn) and both Vanish checks, the chase's and the Encounter
order's ([R-300](../rulings/R-300-the-hounds-of-god-overrule-only-the-catch-roll-and-the-quarrys-vanish.md)); the
catch writes "the Hounds of God run a quarry down". `advancePursuit` lifts the Vanish of a quarry they run down for
that step and its fight, so he can die in it ([R-434](../rulings/R-434-a-quarry-the-hounds-of-god-catch-after-his-vanish-can-die-in-that-fight.md)). Holy wrath is the stage "a realm's alignment fills its hero with
holy wrath against his foe", asked as every fight between two heroes opens (`eachHeroTakesUpHisHolyWrath`, from
`resolvePersonalCombat`, [R-301](../rulings/R-301-holy-wrath-counts-in-every-fight-between-two-heroes.md)): the fighter's
Melee rises within 9 and `pcMeleeDamage` multiplies his blow, rounded up, before the half cap
([R-302](../rulings/R-302-holy-wraths-more-harm-is-each-melee-blows-rounded-up-before-the-half-cap.md)).
