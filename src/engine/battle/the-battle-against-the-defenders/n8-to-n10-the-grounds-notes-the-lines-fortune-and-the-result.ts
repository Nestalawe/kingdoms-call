// The battle against a province's defenders (combatVsNPC, src/engine/battle/battles-against-province-defenders.ts), its
// fourth stage, B-06bc: the terrain's notes and the battle lines with every multiplier (the battle proof's N8), the
// fortune of battle (N9), and the stat block and the result (N10), moved here as they were, the same statements in the
// same order. combatVsNPC calls it where they stood, after the defenders' pre-battle phases (n5-to-n7-…), and hands it
// what the set-up and the attacker's phases returned, as they are. It returns what the later stages read, each final
// here: the deploy, whom each company faced, the two sides' strengths and the fortune, the margin and who won, and the
// skills the battle may train. The two fronts' widths (`lineWidth`, `defLineWidth`) are written and read in this stage
// alone, so they stay its own lets and the battle's state (its type and table in n3-to-n4-…) gains no field. The battle
// proof (tools/proof/README.md, section 8) finds N8's, N9's and N10's anchors in this file; nothing above N8's draws a
// die.
import {
  KC_A_COMMANDERS_TACTICAL_AND_NAVAL_IN_A_BATTLE,
  KC_THE_DEFENDERS_EDGE_AND_A_REALMS_HOME_GROUND_IN_A_BATTLE,
  KC_THE_MASTERY_ORDERS_FACTORS_IN_A_BATTLE,
  KC_THE_STRENGTH_A_SANCTUARYS_WARDS_LEAVE_THE_CASTERS_ENEMIES_IN_A_BATTLE,
  PRIMAL_ARMY_DEFS_P,
} from '../../../content/kingdoms-call-data.ts';
import { kcRng } from '../../rng.ts';
import {
  theChanceOfZealOfASide,
  theFactorARealmsAlignmentStrengthensItsHostInAJustWarBy,
  theFactorARealmsAlignmentSmitesItsFoeBy,
  theLadderReasonOfASmiting,
  theFactorASwornCommandersVowStrengthensHisAttackBy,
  theFactorARealmsAlignmentStrengthensACompanyItsCommanderLeadsBy,
  theFactorZealLiftsASideBy,
  theStrengthsARealmsAlignmentGivesASidesWholeForce,
} from '../../rules/the-registry-of-alignment-abilities.ts';
import { theFavourOfTheOldGods } from '../../rules-on-plain-values/the-ritual-sites-a-pagan-realm-wakes-holds-and-may-use.ts';
import { featDiscovered } from '../../sight/heroes-in-sight-features-discovered-and-army-size-bands.ts';
import { theBlightedProvincesARealmHoldsInTheWorld } from '../../world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts';
import {
  didTheFoeDeclareAWarOnTheRealmOrItsAlly,
  doesTheRealmCrusadeAgainst,
} from '../../realms/relations-and-captures.ts';
import { theVowAHeroHolds } from '../../rules-on-plain-values/the-vow-a-hero-holds-and-the-vows-still-free-among-his-realms-heroes.ts';
import {
  battleDeploy,
  battleFacedClauses,
  battleGridLines,
  battleLineTotal,
  battleMovesLine,
  battleScout,
  battleScoutLine,
  battleWidthLine,
  rollBattleWidth,
} from '../lines.ts';
import { ARCHERY_MISSILE_PCT, ladderLines } from '../ladder.ts';
import { tacMulted } from '../../units/movement.ts';
import {
  AERIAL_TYPES,
  SEA_TYPES,
} from '../../rules-on-plain-values/units-that-fly-sail-or-can-be-carried-through-the-air.ts';
import { battleFortune } from '../fortune.ts';
import {
  doARealmsDiscoveriesWeightTheLinesBehindTheFront,
  whatARealmsDiscoveriesAddToASidesFanaticism,
  whatARealmsDiscoveriesAddToTheWholeArmy,
} from '../../rules/the-registry-of-discovery-effects.ts';
import { doesTheWinnersRaceFlagTheProvinceItWonABattleIn } from '../../rules/the-registry-of-the-race-gifts.ts';
import { effStat } from '../../heroes/effective-skills-and-hidden-heroes.ts';
import {
  SEA_LAND_PENALTY,
  finishSide,
  illusoryTerrainMult,
  isAirborneAtSea,
  ladderRow,
  theBonusACommandersTacticalGivesHisHost,
  theLevelACommanderFightsWithOnceACurseHasTakenEffect,
} from '../terrain-and-unit-strength.ts';
import type { CommandMultiplier } from '../terrain-and-unit-strength.ts';
import type { BattleGrid } from '../lines.ts';
import { druidShortfallLine, terrainNoteList } from '../battle-report-lines-and-force-markers.ts';
import { raidLandedHere } from '../raid-the-coast-and-landing-parties.ts';
import {
  THE_LINE_OF_A_GARRISONS_WHOLE_FORCE_FACTOR,
  THE_LINE_OF_AN_ATTACKERS_WHOLE_FORCE_FACTOR,
  theFortuneAsTheLineTellsIt,
} from '../the-facts-a-battles-lines-record.ts';
import { narrateAll, narrate } from '../../turn/events-and-their-audiences.ts';
import type { TurnContext } from '../../turn/context.ts';
import type { HeroInABattle, ProvinceInABattle } from '../../army-tables.ts';
import type { AForceWideModifierOfASide, TheDefendersOfAProvince } from '../the-facts-a-battles-lines-record.ts';
import { asItsGuardReadsIt } from '../../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import {
  SEA_AIRBORNE_FLYER_PENALTY,
  SEA_AIRBORNE_LAND_PENALTY,
} from '../the-strength-a-host-carried-over-the-sea-by-flyers-keeps.ts';
import type { AUnitInTheBattleAgainstTheDefenders } from './n0-to-n2-the-set-up-the-duel-and-the-sides-to-the-home-ground.ts';
import type { WhatTheSetUpOfTheBattleAgainstTheDefendersHandsOn } from './n3-to-n4-the-attackers-pre-battle-magic-army-spells-archery-flak-and-breach.ts';
import type { WhatTheAttackersPreBattlePhasesInTheBattleAgainstTheDefendersHandOn } from './n5-to-n7-the-defenders-pre-battle-magic-archery-and-army-spells.ts';

/** The fourth stage of the battle against a province's defenders: the terrain's notes and the battle lines with every
 *  multiplier, the fortune of battle, the stat block and the result. It returns what the later stages read. */
export function theGroundsNotesTheLinesTheFortuneAndTheResultOfTheBattleAgainstTheDefenders(
  turnContext: TurnContext,
  c: HeroInABattle,
  prov: ProvinceInABattle,
  neutralGuardHero: HeroInABattle | null | undefined,
  theSetUp: WhatTheSetUpOfTheBattleAgainstTheDefendersHandsOn,
  theAttackersPhases: WhatTheAttackersPreBattlePhasesInTheBattleAgainstTheDefendersHandOn,
) {
  const {
    G,
    theAttackerAsTheGuardsReadHim,
    narrative,
    armies,
    defenders,
    theAttackersRealm,
    _npcAtkMorale,
    _npcDefMorale,
    cName,
    atkSide,
    defHero,
    tactSkill: theAttackersTacticalBeforeTheMagic,
    isLandBattle,
    defBonus,
    atkHomeBonus,
    theRealmOfTheGarrison,
    MISSILE_ARMIES,
    archSkillAtk,
    archMissileBonus,
    navalSkillAtk: theAttackersNavalBeforeTheMagic,
    _provCoastal,
    playerAlign,
  } = theSetUp;
  const { defTactLvl, defTactBonus } = theAttackersPhases;
  // The attacker's Tactical and Naval as the battle counts them, once both sides' magic has taken effect: a Curse their
  // commander cast after the set-up counted them withers one (R-162), as between heroes.
  const tactSkill = theLevelACommanderFightsWithOnceACurseHasTakenEffect(
    c,
    'tactical',
    theAttackersTacticalBeforeTheMagic,
  );
  const effectiveTactBonus = theBonusACommandersTacticalGivesHisHost(tactSkill, isLandBattle); // land battles only
  // (its line at sea follows the Tactical the battle counts, so it is written once the magic has taken effect)
  if (tactSkill > 0 && !isLandBattle)
    narrate(narrative, { kind: "the attacker's Tactical command does not apply at sea", cName: atkSide });
  const navalSkillAtk = theLevelACommanderFightsWithOnceACurseHasTakenEffect(
    c,
    'naval',
    theAttackersNavalBeforeTheMagic,
  );
  const navalFleetBonus =
    1 +
    navalSkillAtk * KC_A_COMMANDERS_TACTICAL_AND_NAVAL_IN_A_BATTLE.theRiseEachLevelOfNavalGivesHisFleetsAndSeaBeasts;
  // ── TERRAIN MODIFIER NOTES ──
  {
    const _tn = terrainNoteList(armies, prov.terrain);
    if (_tn)
      narrate(narrative, {
        kind: "the terrain's effect on the attacker's units",
        terrain: prov.terrain,
        cName: atkSide,
        unitsTheTerrainMarks: _tn,
      });
  } // 2026-09-23d: shared formatter
  if (!isLandBattle && armies.some((a) => !AERIAL_TYPES.has(a.type) && !SEA_TYPES.has(a.type))) {
    // 2026-09-23e: flying beasts are not "land units at sea"
    if (isAirborneAtSea(armies))
      narrate(narrative, {
        kind: 'hosts airborne over open water fight at a penalty against the defenders',
        seaAirborneLandPenalty: SEA_AIRBORNE_LAND_PENALTY,
        seaAirborneFlyerPenalty: SEA_AIRBORNE_FLYER_PENALTY,
      });
    else
      narrate(narrative, {
        kind: 'land units fight at sea at a penalty against the defenders',
        seaLandPenalty: SEA_LAND_PENALTY,
      });
  }

  // ── BATTLE LINES ──
  // (The old count-based "N flanking units" line is gone — it described a mechanic that no longer existed.)
  const atkFlankDisc = doARealmsDiscoveriesWeightTheLinesBehindTheFront(theAttackersRealm);
  const terrainFront = rollBattleWidth(prov.terrain); // 2026-10-11: rolled once per battle, shared by both sides; the scout may take one wider or narrower (battleDeploy)
  let lineWidth = terrainFront;
  // Illusory Terrain: if this province is cloaked by an enemy's illusion, the attacker is
  // disoriented — each unit fights as though caught in the worst ground for its kind (min −15%).
  const _illCasterN = prov._illusoryTerrain ? prov._illusoryTerrain.caster : null;
  const _atkIllActive = _illCasterN != null && c.player !== _illCasterN;
  if (_atkIllActive)
    narrate(narrative, {
      kind: "the illusory ground of the province confuses a side's forces",
      provName: prov.name,
      sideName: atkSide,
    });
  // 2026-09-23b: rows built by ladderRow so the Battle-stats ladder names every modifier and
  // reconciles with rawAtkStr exactly. Same multipliers as before, same order-independent product.
  // The dead fear nothing (B-09g, R-325): each skeletal company the attacker's king or hero leads, at its factor (the
  // alignment abilities' registry's runner); the living companies beside them, none.
  let theSkeletalCompaniesLifted = 0;
  let theFactorTheDeadFearNothingGives = 1;
  // (lifted by each blighted province the attacker's realm holds: B-09h item 6)
  const theBlightedProvincesTheAttackersRealmHolds = theBlightedProvincesARealmHoldsInTheWorld(G.world, c.player);
  const armiesWithStr = armies
    .map((a) => {
      const cmd: CommandMultiplier[] = [];
      const theDeadFearNothing = theFactorARealmsAlignmentStrengthensACompanyItsCommanderLeadsBy(
        theAttackersRealm?.alignment,
        {
          isItSkeletal: Boolean(a._isSkeletal),
          theBlightedProvincesItsRealmHolds: theBlightedProvincesTheAttackersRealmHolds,
        },
      );
      if (theDeadFearNothing !== null) {
        cmd.push({
          key: 'dead',
          reason: { kind: 'the dead fear nothing', multiplier: theDeadFearNothing },
          m: theDeadFearNothing,
        });
        theSkeletalCompaniesLifted++;
        theFactorTheDeadFearNothingGives = theDeadFearNothing;
      }
      if (MISSILE_ARMIES.has(a.type))
        cmd.push({
          key: 'arch',
          reason: { kind: 'archery', level: archSkillAtk, multiplier: archMissileBonus },
          m: archMissileBonus,
        });
      if (SEA_TYPES.has(a.type))
        cmd.push({
          key: 'nav',
          reason: { kind: 'naval', level: navalSkillAtk, multiplier: navalFleetBonus },
          m: navalFleetBonus,
        }); // Naval lifts fleets on land AND sea
      else
        cmd.push({
          key: 'tac',
          reason: { kind: 'tactical', multiplier: tacMulted(effectiveTactBonus, c) },
          m: tacMulted(effectiveTactBonus, c),
        }); // land AND air units (flyers since 2026-09-23c)
      if (_atkIllActive)
        cmd.push({
          key: 'ill',
          reason: { kind: 'illusory terrain', multiplier: illusoryTerrainMult(a.type) },
          m: illusoryTerrainMult(a.type),
        });
      return ladderRow(
        turnContext,
        a,
        c,
        playerAlign,
        prov.terrain,
        {
          force: armies,
          enemyForce: defenders,
          isAttacker: true,
          amphibious: !!c._amphibiousAssault,
          coastal: _provCoastal,
        },
        cmd,
      );
    })
    .sort((x, y) => Number(y.fly) - Number(x.fly) || y.base - x.base); // flying first, then strongest

  battleLineTotal(armiesWithStr, lineWidth, atkFlankDisc); // undamaged, before whole-force (2026-09-24); its total read by nothing, the call kept as it was
  // (2026-09-23b: the old comment here said the Archery strength bonus had never been applied — it
  // was, via archMissileBonus above. Archery is now +5%/level on missile units by design, and the
  // Battle-stats ladder names it on the units it reached.) Show Druid shortfall warnings
  effStat(turnContext, c, 'druid'); // (read as it always was; its value has been read by nothing since 2026-09-23d)
  {
    const _dl = druidShortfallLine(turnContext, atkSide, c, armies, playerAlign);
    if (_dl) narrate(narrative, _dl);
  } // 2026-09-23d: one line, not one per unit
  // (2026-09-23d: the standalone "Naval N grants +x%" line is retired — the ladder names it.)
  // Defender missile bonus — mirrors the attacker's. If the defending force has a commander
  // (defHero — a leaderless garrison passes null), their Archery lifts the garrison's bow and
  // crossbow units by +10% per level, exactly as it does for an attacker.
  const archSkillDef = defHero ? effStat(turnContext, defHero, 'archery') : 0;
  const defArchMissileBonus = 1 + archSkillDef * ARCHERY_MISSILE_PCT; // +5%/level (2026-09-23b) · sd07 Fire Arrows now via armStr
  // the defending commander's Naval lifts the fleets / sea-beasts they lead — land or sea —
  // exactly as the attacker's does.
  const navalSkillDef = theLevelACommanderFightsWithOnceACurseHasTakenEffect(
    defHero,
    'naval',
    defHero ? effStat(turnContext, defHero, 'naval') : 0,
  );
  const defNavalFleetBonus =
    1 +
    navalSkillDef * KC_A_COMMANDERS_TACTICAL_AND_NAVAL_IN_A_BATTLE.theRiseEachLevelOfNavalGivesHisFleetsAndSeaBeasts;
  let defLineWidth = terrainFront;
  // the defenders' Flanking Tactics come from the province OWNER (a player garrison) or the
  // defending commander's realm — previously hard-coded ×0.5 whatever discoveries they held.
  const defFlankDisc =
    (prov.owner != null && doARealmsDiscoveriesWeightTheLinesBehindTheFront(G.players[prov.owner])) ||
    (!!defHero &&
      defHero.player != null &&
      doARealmsDiscoveriesWeightTheLinesBehindTheFront(G.players[defHero.player]));
  const defsWithStr = (asItsGuardReadsIt(prov.neutralDefenders) ?? [])
    .map((a) => {
      const cmd: CommandMultiplier[] = [];
      if (MISSILE_ARMIES.has(a.type))
        cmd.push({
          key: 'arch',
          reason: { kind: 'archery', level: archSkillDef, multiplier: defArchMissileBonus },
          m: defArchMissileBonus,
        });
      if (SEA_TYPES.has(a.type))
        cmd.push({
          key: 'nav',
          reason: { kind: 'naval', level: navalSkillDef, multiplier: defNavalFleetBonus },
          m: defNavalFleetBonus,
        }); // defender's Naval, land or sea
      const landUnit = !SEA_TYPES.has(a.type); // land AND air units — flyers take Tactical since 2026-09-23c
      if (landUnit && prov.terrain !== 'sea')
        cmd.push({
          key: 'tac',
          reason: { kind: 'tactical', multiplier: tacMulted(defTactBonus, defHero) },
          m: tacMulted(defTactBonus, defHero),
        });
      // the creed of the realm that holds the province, as the defenders' header counts it (R-164)
      return ladderRow(
        turnContext,
        a,
        defHero,
        prov.owner != null ? G.players[prov.owner]?.alignment : null,
        prov.terrain,
        {
          force: defenders,
          enemyForce: armies,
          isAttacker: false,
          ownerRace: prov.owner != null ? G.players[prov.owner]?.race : null,
          ownerPi: prov.owner ?? null,
          coastal: _provCoastal,
        },
        cmd,
      );
    })
    .sort((x, y) => Number(y.fly) - Number(x.fly) || y.base - x.base);
  // the defender's half of the same phantom bonus, removed for the same reason.
  // (2026-09-23d: the defender's standalone Naval line is retired likewise.)
  // Tactical on every land unit of a land battle — the same scope the attacker and both PvP sides
  // use.
  battleLineTotal(defsWithStr, defLineWidth, defFlankDisc); // undamaged, before whole-force (2026-09-24); its total read by nothing, the call kept as it was
  // (Illusory Terrain is applied per-unit above, folded into each attacker's strength.)
  // WHITE L7 — Sanctuary (R-164, B-09a): against a realm's garrison, as between heroes, the enemies of the warding
  // caster's realm fight at −25% in the warded province this turn, the attacker or the garrison.
  const _sanctBy = theRealmOfTheGarrison && prov._sanctuaryTurn === G.turn ? prov._sanctuaryBy : null;
  const atkSanct =
    _sanctBy != null && c.player !== _sanctBy
      ? KC_THE_STRENGTH_A_SANCTUARYS_WARDS_LEAVE_THE_CASTERS_ENEMIES_IN_A_BATTLE.theFactorOnEachSideNotTheCastersRealm
      : 1;
  const defSanct =
    _sanctBy != null && prov.owner !== _sanctBy
      ? KC_THE_STRENGTH_A_SANCTUARYS_WARDS_LEAVE_THE_CASTERS_ENEMIES_IN_A_BATTLE.theFactorOnEachSideNotTheCastersRealm
      : 1;
  if (atkSanct < 1)
    narrate(narrative, {
      kind: "the sanctuary wards of the province sap a side's attackers",
      provName: prov.name,
      sideName: atkSide,
    });
  if (defSanct < 1)
    narrate(narrative, { kind: 'the sanctuary wards of the province sap its garrison', provName: prov.name });
  // L7/L9 MASTERY ORDER battle modifiers vs an NPC garrison (c is always the attacker here;
  // Feigned Retreat is purely defensive and correctly has no place on an attack).
  let atkOrdN = 1;
  const defOrdN = 1;
  if (c._grandStratagemTurn === G.turn) {
    atkOrdN *= KC_THE_MASTERY_ORDERS_FACTORS_IN_A_BATTLE.aGrandStratagem;
    narrate(narrative, { kind: 'the attacker unfolds a grand stratagem against the defenders', cName: atkSide });
  }
  if (raidLandedHere(turnContext, c, prov)) {
    atkOrdN *= KC_THE_MASTERY_ORDERS_FACTORS_IN_A_BATTLE.aRaidOnTheCoastStormingAshore;
    narrate(narrative, {
      kind: 'the attacker storms ashore in a raid on the coast against the defenders',
      cName: atkSide,
    });
  } // 2026-09-23e: only a coast attacked from the sea
  // Phantasmal Armies lasts only until the end of the next battle the hero is in — clear it now.
  {
    const _rc: HeroInABattle | undefined = G.characters[c.id];
    if (_rc) delete _rc._phantasmalBonus;
    if (theAttackerAsTheGuardsReadHim) delete c._phantasmalBonus;
  }

  // Fanaticism check: the attacker's chance of zeal its realm's alignment gives (the alignment abilities' registry,
  // P1-19au1), and its discoveries' share but for an Undead realm's (R-213); a realm's garrison rolls below (R-164), a
  // province's neutral defenders never
  const fanatic =
    kcRng() <
    theChanceOfZealOfASide(
      theAttackersRealm?.alignment,
      whatARealmsDiscoveriesAddToASidesFanaticism(theAttackersRealm, {
        theSide: 'atk',
        theGround: prov.terrain,
        theForce: armies,
      }),
    ); // fanatic discoveries
  // (An Undead host's skeletal companies fight at the dead fear nothing's factor, each in its row above, since B-09g;
  // Evil's savage fury is a whole-force factor since B-09f, below. The Druidic mirror, Wild Ferocity — ×1.25 for a
  // host with any Creature — was retired on 2026-10-13 (a maintainer, Creatures and Monsters I): the Druidic crown keeps its
  // Home of the Wild and mastery; its waiver went in B-09i, R-351.)
  const fanMult = theFactorZealLiftsASideBy(fanatic);
  // EVIL — Savage Fury (B-09f, R-313): the attacker's host, and a realm's garrison with no hero, whose realm's alignment
  // holds it, with a Monster in its force: its row's factor attacking or defending, among the whole-force factors
  // (R-258; the alignment abilities' registry's runner). And Dominion of the Pits (B-09f), in Monster country no realm
  // holds when attacking, its own when defending; and Home of the Wild (B-09i, R-352), a Druidic side in forest or
  // jungle.
  const _atkWholeForceNPC = theStrengthsARealmsAlignmentGivesASidesWholeForce(theAttackersRealm?.alignment, {
    isItAttacking: true,
    theForce: armies,
    theProvince: {
      terrain: prov.terrain,
      race: prov.race,
      armyTypes: prov.armyTypes,
      isItHeldByNoRealm: prov.owner == null,
      isItHeldByTheSidesRealm: prov.owner != null && prov.owner === c.player,
    },
    // Favour of the Old Gods (B-09j, R-372): the attacker's realm's, from the world's provinces and the sites it found
    theFavourOfTheSidesRealm: theFavourOfTheOldGods(G.world.provinces, c.player, (f) => featDiscovered(f, c.player)),
  });
  for (const s of _atkWholeForceNPC)
    narrate(narrative, {
      kind: THE_LINE_OF_AN_ATTACKERS_WHOLE_FORCE_FACTOR[s.theAbility],
      cName: atkSide,
      theFactor: s.theFactor,
    });
  if (fanatic) narrate(narrative, { kind: "the attacker's troops fight with fanatical zeal", cName: atkSide });
  if (theSkeletalCompaniesLifted > 0)
    narrate(narrative, {
      kind: "a side's dead fear nothing",
      sideName: atkSide,
      theSkeletalCompanies: theSkeletalCompaniesLifted,
      theFactor: theFactorTheDeadFearNothingGives,
    });
  // R-164 (B-09a): a realm's garrison rolls its creed's zeal (its discoveries' share too), after the attacker (holy
  // ground no longer doubles it since B-09d). The dead fear nothing needs a leader, so a garrison's skeletal
  // companies fight with none (R-325); Savage Fury needs none (R-313), below.
  const _garrisonsChanceOfZeal = theRealmOfTheGarrison
    ? theChanceOfZealOfASide(
        theRealmOfTheGarrison.alignment,
        whatARealmsDiscoveriesAddToASidesFanaticism(theRealmOfTheGarrison, {
          theSide: 'def',
          theGround: prov.terrain,
          theForce: defenders,
        }),
      )
    : 0;
  const garrisonFanatic = !!theRealmOfTheGarrison && kcRng() < _garrisonsChanceOfZeal;
  const defFanMult = theFactorZealLiftsASideBy(garrisonFanatic);
  if (garrisonFanatic)
    narrate(narrative, { kind: "a realm's garrison fights with fanatical zeal", provName: prov.name });
  const _defWholeForceNPC = theRealmOfTheGarrison
    ? theStrengthsARealmsAlignmentGivesASidesWholeForce(theRealmOfTheGarrison.alignment, {
        isItAttacking: false,
        theForce: defenders,
        theProvince: {
          terrain: prov.terrain,
          race: prov.race,
          armyTypes: prov.armyTypes,
          isItHeldByNoRealm: prov.owner == null,
          isItHeldByTheSidesRealm: prov.owner != null,
          // Ground of the Old Gods (B-09j, R-374): the garrison defends a province holding a ritual site
          doesItHoldARitualSite: prov.features.some((f) => !!f.ritualSite),
        },
        theFavourOfTheSidesRealm: theFavourOfTheOldGods(G.world.provinces, prov.owner, (f) =>
          featDiscovered(f, prov.owner),
        ),
      })
    : [];
  for (const s of _defWholeForceNPC)
    narrate(narrative, {
      kind: THE_LINE_OF_A_GARRISONS_WHOLE_FORCE_FACTOR[s.theAbility],
      provName: prov.name,
      theFactor: s.theFactor,
    });
  const discArmyBonus = 1 + whatARealmsDiscoveriesAddToTheWholeArmy();
  if (discArmyBonus > 1)
    narrate(narrative, {
      kind: "the attacker's realm discoveries strengthen his army",
      discoveriesArmyBonus: discArmyBonus,
    });

  // Apply discovery bonuses to final attack str
  const finalAtkMod = discArmyBonus;
  // …and a realm's garrison its own realm's (R-164), as between heroes
  const defDiscBonus = theRealmOfTheGarrison ? 1 + whatARealmsDiscoveriesAddToTheWholeArmy() : 1;
  // GOOD — the Vow of the Banner (B-09b): the host its living commander leads fights the harder attacking a province
  // outside his realm's own land (the alignment abilities' registry's runner, handed his vow).
  const theVowOfTheCommander = !c.alive ? null : theVowAHeroHolds(c);
  const _vowFactorNPC =
    prov.owner === c.player ? null : theFactorASwornCommandersVowStrengthensHisAttackBy(theVowOfTheCommander);
  if (_vowFactorNPC !== null && theVowOfTheCommander !== null)
    narrate(narrative, {
      kind: "a sworn commander's vow carries his host into land not his realm's",
      atkName: atkSide,
      theVow: theVowOfTheCommander,
      theFactor: _vowFactorNPC,
    });
  // GOOD — a just war (B-09c2 item 13, R-279): the attacker's host, its realm's alignment holding it, fights the harder
  // against the province's owner when the owner declared war on its realm or on one of its allies, while that war
  // lasts (the alignment abilities' registry's runner). The defenders are the owner's garrison or a guard, no host.
  const _atkJustWarNPC =
    c.player != null && didTheFoeDeclareAWarOnTheRealmOrItsAlly(turnContext, c.player, prov.owner)
      ? theFactorARealmsAlignmentStrengthensItsHostInAJustWarBy(G.players[c.player]?.alignment)
      : null;
  if (_atkJustWarNPC !== null) narrate(narrative, { kind: "the attacker's host fights a just war", atkName: atkSide });
  // DIVINE — Smite the Unholy (B-09d, R-290): the attacker's host against the owner's garrison, and a realm's garrison
  // (R-164) against the attacker's host, each whose realm's alignment holds it, against a realm of a creed it smites
  // (the alignment abilities' registry's runner: the best one). A neutral guard has no realm, so no creed.
  const _theOwnersCreed = prov.owner == null ? null : (G.players[prov.owner]?.alignment ?? null);
  const _theAttackersCreed = c.player == null ? null : (G.players[c.player]?.alignment ?? null);
  // (a crusade, B-09d, R-285: in Smite's stage, the better of the two, against the realm crusaded against while at war)
  const _atkSmiteNPC =
    c.player == null || !theRealmOfTheGarrison
      ? null
      : theFactorARealmsAlignmentSmitesItsFoeBy(_theAttackersCreed, {
          theFoesAlignment: _theOwnersCreed,
          isItAFoeTheRealmCrusadesAgainst: doesTheRealmCrusadeAgainst(turnContext, c.player, prov.owner),
        });
  if (_atkSmiteNPC?.theAbility === 'a-divine-realms-hosts-on-crusade')
    narrate(narrative, {
      kind: "the attacker's host fights a crusade",
      atkName: atkSide,
      theFactor: _atkSmiteNPC.theFactor,
    });
  else if (_atkSmiteNPC !== null)
    narrate(narrative, {
      kind: "the attacker's host smites the unholy",
      atkName: atkSide,
      theFoesCreed: _theOwnersCreed ?? '',
      theFactor: _atkSmiteNPC.theFactor,
    });
  const _defSmiteNPC = theRealmOfTheGarrison
    ? theFactorARealmsAlignmentSmitesItsFoeBy(theRealmOfTheGarrison.alignment, {
        theFoesAlignment: _theAttackersCreed,
        isItAFoeTheRealmCrusadesAgainst: doesTheRealmCrusadeAgainst(turnContext, prov.owner, c.player),
      })
    : null;
  if (_defSmiteNPC?.theAbility === 'a-divine-realms-hosts-on-crusade')
    narrate(narrative, {
      kind: "a realm's garrison fights a crusade",
      provName: prov.name,
      theFactor: _defSmiteNPC.theFactor,
    });
  else if (_defSmiteNPC !== null)
    narrate(narrative, {
      kind: "a realm's garrison smites the unholy",
      provName: prov.name,
      theFoesCreed: _theAttackersCreed ?? '',
      theFactor: _defSmiteNPC.theFactor,
    });
  // Post-multiplier base strengths — every battle-level multiplier (fanaticism, discoveries,
  // morale, home/defensive bonus, illusory, consecrate) folded in, BEFORE the dice.
  // 2026-09-24 (Toby): whole-force multipliers per unit BEFORE pre-battle damage (finishSide). These
  // lists are the single source of each side's force product — the ladder prints them as they are.
  const _nAtkFM: AForceWideModifierOfASide[] = [
    { reason: 'morale', m: _npcAtkMorale },
    { reason: 'orders', m: atkOrdN },
    { reason: 'home-ground', m: atkHomeBonus },
    { reason: 'fanaticism', m: fanMult },
    { reason: 'discoveries', m: finalAtkMod },
    { reason: 'the-vow-of-the-banner', m: _vowFactorNPC ?? 1 },
    { reason: 'a-just-war', m: _atkJustWarNPC ?? 1 },
    { reason: theLadderReasonOfASmiting(_atkSmiteNPC), m: _atkSmiteNPC?.theFactor ?? 1 },
    { reason: 'sanctuary-wards', m: atkSanct },
    ..._atkWholeForceNPC.map((s) => ({ reason: s.theAbility, m: s.theFactor })),
  ];
  const _nDefFM: AForceWideModifierOfASide[] = [
    { reason: 'fanaticism', m: defFanMult },
    { reason: 'defenders-position', m: defBonus },
    { reason: 'morale', m: _npcDefMorale },
    { reason: 'discoveries', m: defDiscBonus },
    { reason: 'sanctuary-wards', m: defSanct },
    { reason: 'orders', m: defOrdN },
    { reason: theLadderReasonOfASmiting(_defSmiteNPC), m: _defSmiteNPC?.theFactor ?? 1 },
    ..._defWholeForceNPC.map((s) => ({ reason: s.theAbility, m: s.theFactor })),
  ];
  const _gA: { grid?: BattleGrid } = {},
    _gD: { grid?: BattleGrid } = {};
  finishSide(armiesWithStr, lineWidth, atkFlankDisc, _nAtkFM, {
    terrain: prov.terrain,
    tac: tactSkill,
    enemy: defsWithStr,
    enemyTac: defTactLvl,
    out: _gA,
  });
  finishSide(defsWithStr, defLineWidth, defFlankDisc, _nDefFM, {
    terrain: prov.terrain,
    tac: defTactLvl,
    enemy: armiesWithStr,
    enemyTac: tactSkill,
    out: _gD,
  });
  // 2026-10-11 Battle lines III: the better-explored side picks the width and lines up second; the
  // commanders then shift their lines, one swap per Tactical level. The ground's own defenders (a
  // neutral guard, a standing garrison) know it fully. finishSide's grids are replaced by the deploy's.
  const _explA = (prov.exploredBy?.[String(c.player)] ?? 0) || 0,
    _explD =
      KC_THE_DEFENDERS_EDGE_AND_A_REALMS_HOME_GROUND_IN_A_BATTLE.theShareOfTheirGroundAProvincesOwnDefendersHaveExplored;
  const _dep = battleDeploy(armiesWithStr, defsWithStr, {
    terrain: prov.terrain,
    roll: terrainFront,
    tacA: tactSkill,
    tacD: defTactLvl,
    flankA: atkFlankDisc,
    flankD: defFlankDisc,
    scout: battleScout(_explA, _explD),
  });
  _gA.grid = _dep.gA;
  _gD.grid = _dep.gD;
  lineWidth = defLineWidth = _dep.W;
  // Who each company fought, for the fate lines (2026-10-12, Toby): read now, while the rows carry the deploy's facing.
  // Each enemy side as the clauses name it (plan P1-12d28: a record; the prose writes the label): the defenders (their
  // guard, " (wandering)" cut, else the realm's garrison of the province or its defenders), and the attacker by his
  // plain name, " (wandering)" cut, never "X's leaderless host".
  const _facedDefNm: TheDefendersOfAProvince = defHero
    ? { kind: 'the defenders led by their guard', guardName: defHero.name.replace(' (wandering)', '') }
    : prov.owner != null && !neutralGuardHero
      ? { kind: "a realm's garrison of a province with no guard to lead it", provName: prov.name }
      : { kind: 'the defenders of a province with no guard to lead them', provName: prov.name, capitalised: false };
  const _facedA = battleFacedClauses(_dep.gA, _facedDefNm),
    _facedD = battleFacedClauses(_dep.gD, {
      heroName: (c.name || cName || '').replace(' (wandering)', ''),
      leaderless: false,
    });
  // (the deploy faces both grids)
  const theAttackersFace = _gA.grid.face,
    theDefendersFace = _gD.grid.face;
  if (!theAttackersFace || !theDefendersFace)
    throw new TypeError("Cannot read properties of undefined (reading 'total')");
  const atkBaseStr = theAttackersFace.total,
    defBaseStr = theDefendersFace.total;
  // The defenders as the report lines name them (plan P1-12d30: a record; the prose writes the label): their guard, or
  // the defenders of the province with no guard to lead them; the grid names a side with no guard "Guards".
  const _defSideStat: TheDefendersOfAProvince = defHero
    ? { kind: 'the defenders led by their guard', guardName: defHero.name }
    : { kind: 'the defenders of a province with no guard to lead them', provName: prov.name, capitalised: false };
  narrate(narrative, battleWidthLine(prov.terrain, lineWidth));
  narrate(narrative, battleScoutLine(_dep, atkSide, _defSideStat, _explA, _explD));
  {
    const _mv = battleMovesLine(_dep, atkSide, _defSideStat);
    if (_mv) narrate(narrative, _mv);
  }
  narrateAll(narrative, [
    ...battleGridLines(
      defHero
        ? { kind: 'the defenders led by their guard', guardName: defHero.name }
        : { kind: "a province's guards with no guard to name them" },
      _gD.grid,
      true,
    ),
    ...battleGridLines(atkSide, _gA.grid, false),
  ]);
  // Roll with variance — each side rolls 0 to 70% of the stronger side's POST-multiplier
  // strength. Dice basis unified with the PvP path: both scale the random swing off the FULL
  // effective strength each force brings to the field (all multipliers applied), so luck is
  // proportional to what the armies are actually worth in this battle. Item 9: fortune of battle
  // — one swing, applied as a pair of luck multipliers (see battleFortune).
  const _fort = battleFortune();
  const atkRoll = _fort.atk,
    defRoll = _fort.def;
  const finalAtk = atkBaseStr * atkRoll;
  const finalDef = defBaseStr * defRoll;

  // (Battle-line width is applied above in the strength calculations, using the
  // terrain-based front width. No separate cosmetic line needed here.)

  // ── STAT BLOCK (visible to GM; included in player chronicle) ── the summary now reports the
  // EFFECTIVE strength (every multiplier already folded in — tactical is baked into the raw sum,
  // not applied again) plus the dice, so the numbers reconcile: effective + roll = final. The
  // "(incl. …)" note lists the multipliers already applied, for context — it is not a formula to
  // re-multiply. (Per-factor lines above give the full breakdown.)
  // 2026-09-23b: strength LADDER per side (see ladderLines) replaces the one-line "(incl. …)"
  // summary. The Whole-force lists MUST mirror atkBaseStr / defBaseStr above.
  const _nAtkTm = tacMulted(effectiveTactBonus, c),
    _nDefTm = tacMulted(defTactBonus, defHero);
  narrate(narrative, { kind: "the battle's statistics begin" });
  narrateAll(
    narrative,
    ladderLines('attacker', atkSide, armiesWithStr, lineWidth, atkFlankDisc, _nAtkFM, atkBaseStr, {
      grid: _gA.grid,
      tact: isLandBattle && _nAtkTm > 1 ? { mult: _nAtkTm, reason: { kind: 'tactical', multiplier: _nAtkTm } } : null,
    }),
  );
  narrateAll(
    narrative,
    ladderLines('defender', _defSideStat, defsWithStr, defLineWidth, defFlankDisc, _nDefFM, defBaseStr, {
      grid: _gD.grid,
      tact:
        prov.terrain !== 'sea' && _nDefTm > 1
          ? { mult: _nDefTm, reason: { kind: 'tactical', multiplier: _nDefTm } }
          : null,
    }),
  );
  narrate(narrative, {
    kind: 'the fortune of the battle',
    atkLabel: atkSide,
    defLabel: _defSideStat,
    atkBase: atkBaseStr,
    defBase: defBaseStr,
    fortune: theFortuneAsTheLineTellsIt(_fort),
  });

  // Combat result narrative
  const margin = finalAtk - finalDef;
  const won = margin >= 0;
  // ORC — Raiders' Muster (2026-10-11, Toby): an orc realm's win in an orcish province (the end-of-turn pass reads the flag).
  if (won && doesTheWinnersRaceFlagTheProvinceItWonABattleIn(theAttackersRealm?.race, { theProvincesRace: prov.race }))
    prov._raidersMuster = G.turn;
  // …and a realm's garrison that holds (R-164), as between heroes
  if (
    !won &&
    theRealmOfTheGarrison &&
    doesTheWinnersRaceFlagTheProvinceItWonABattleIn(theRealmOfTheGarrison.race, { theProvincesRace: prov.race })
  )
    prov._raidersMuster = G.turn;
  // Tactical gain for winning a land battle is rolled AT THE END of the battle (just before the
  // return) so the 📈 line closes the battle report instead of preceding it in the chronicle.
  const _rollTacticalGain = won && prov.terrain !== 'sea';
  const _rollNavalGain = won && prov.terrain === 'sea'; // winning a SEA battle trains Naval (the sea-combat skill), mirroring Tactical on land
  // DRUID (2026-09-21, Toby): any battle with primal (Creature/Monster) units on EITHER side trains
  // Druid — full chance for the winner, half for the loser. Read before casualties are removed.
  // the primal units' rows, read by any unit's type
  const primalDefs: Readonly<Partial<Record<string, unknown>>> = PRIMAL_ARMY_DEFS_P;
  const _primalInBattle = [
    ...(asItsGuardReadsIt(c.armies) ?? []),
    ...(asItsGuardReadsIt(prov.neutralDefenders) ?? []),
    ...(neutralGuardHero?.armies ?? []),
  ].some((a: AUnitInTheBattleAgainstTheDefenders | null | undefined) => a && primalDefs[a.type]);
  const _rollDruidGain = _primalInBattle;

  // (The closeness of the battle once kept here, read by nothing, went with P1-10b24.)
  return {
    _dep,
    _facedA,
    _facedD,
    atkBaseStr,
    defBaseStr,
    _fort,
    finalAtk,
    finalDef,
    margin,
    won,
    _rollTacticalGain,
    _rollNavalGain,
    _rollDruidGain,
  };
}
