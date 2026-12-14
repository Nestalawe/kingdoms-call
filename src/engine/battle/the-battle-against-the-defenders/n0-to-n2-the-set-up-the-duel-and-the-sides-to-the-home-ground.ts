// The battle against a province's defenders (combatVsNPC, src/engine/battle/battles-against-province-defenders.ts), its
// first stage, B-06az: the set-up (the negations, the tiers that fight, the deploy line, Terror; the battle proof's N0),
// the duel before the battle (N1) and the sides (N2: a slain commander, Tactical, the defender's edge and Siege,
// Shield of the Realm, the items at the walls, home), moved here as they were, the same statements in the same order.
// combatVsNPC calls it where they stood and takes, under the same names, what its later stages read. Nothing it hands
// on is written after it (its three lets, tactSkill, defBonus and navalSkillAtk, are final here), so each is handed on
// as a value. tactSkill and navalSkillAtk are the attacker's levels before the battle's magic: N8 counts them again
// once a Curse has taken effect (R-162). The battle proof (tools/proof/README.md, section 8) finds N1's and N2's anchors in this file; the draws
// above N1's (the tiers that fight, the attack's verb) have no anchor above them here, so they count under the caller's
// line, N0, as they did.
//
// The battle's state, the lets its stages share (who writes each and who reads it), is written with its type in the
// file of the first stage that writes it, n3-to-n4-the-attackers-pre-battle-magic-army-spells-archery-flak-and-breach.ts
// (B-06ba).
import { isTheBattleFoughtByNight } from '../a-battle-fought-by-night.ts';
import { theLastRitesOfABattleAsItBegins } from '../../graves.ts';
import { theAlignmentARealmReadsAs } from '../../rules-on-plain-values/the-alignment-a-realm-reads-as-its-own-or-the-one-a-realm-of-none-reads-as.ts';
import {
  KC_THE_CHANCE_EACH_UNIT_FIGHTS_A_QUALITY_TIER_HIGHER_IN_A_BATTLE,
  KC_THE_DEFENDERS_EDGE_AND_A_REALMS_HOME_GROUND_IN_A_BATTLE,
  KC_UNIT_CLASS,
} from '../../../content/kingdoms-call-data.ts';
import { kcRng } from '../../rng.ts';
import { theDefendersFortificationsAfterTheCommandersItems } from '../../rules/the-registry-of-magic-item-effects.ts';
import {
  theFactorARealmsAlignmentStrengthensItsDefenceOfItsOwnGroundBy,
  theFactorARealmsAlignmentStrengthensItsDefenceOfItsConsecratedGroundBy,
} from '../../rules/the-registry-of-alignment-abilities.ts';
import { SKILL_LABELS } from '../../army-tables.ts';
import { ARCHERY_MISSILE_PCT } from '../ladder.ts';
import { homeFounderOf } from '../../grand-design.ts';
import { activeItems } from '../../items/equipment.ts';
import { dispFloor } from '../../rules-on-plain-values/a-number-shown-to-a-player-rounded-down.ts';
import { injectPhantoms } from '../../world/map-helpers.ts';
import { perkTier } from '../../titles/perks.ts';
import {
  theShareARealmsDiscoveriesFortifyItsOwnGroundBy,
  whatARealmsDiscoveriesAddToASiege,
} from '../../rules/the-registry-of-discovery-effects.ts';
import { charMinor } from '../../titles/title-holders-and-battle-merit.ts';
import { theLevelsAHerosTitlesAddToHisTacticalInABattle } from '../../rules/the-registry-of-the-minor-titles-perks.ts';
import { effStat } from '../../heroes/effective-skills-and-hidden-heroes.ts';
import { armStr, condottieriNarrative, kinNarrative, provIsCoastal } from '../terrain-and-unit-strength.ts';
import { realCharOf } from '../best-commander.ts';
import { theTacticalACommandersCompanionsAddInABattle } from '../the-tactical-a-commanders-companions-add-in-a-battle.ts';
import { forceMarker } from '../battle-report-lines-and-force-markers.ts';
import { weakenTheDefendersByTheTerrorThere } from '../evil-terror.ts';
import { isConsecrated } from '../../world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts';
import { magicItemsLine } from '../../personal-combat/duels-and-character-encounters.ts';
import { preBattleDuel } from '../pre-battle-duels.ts';
import {
  THE_NUMBER_OF_VERBS_AN_ATTACK_IS_TOLD_WITH,
  THE_VERB_A_PROVINCES_DEFENDERS_STAND_WITH,
} from '../the-facts-a-battles-lines-record.ts';
import { narrate } from '../../turn/events-and-their-audiences.ts';
import type { NarrativeLine } from '../../turn/events-and-their-audiences.ts';
import type { TheDefendersOfAProvince } from '../the-facts-a-battles-lines-record.ts';
import { asItsGuardReadsIt } from '../../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import type { TurnContext } from '../../turn/context.ts';
import type { ArmyInABattle, HeroInABattle, ProvinceInABattle } from '../../army-tables.ts';

/** A unit in the battle against a province's defenders: a unit in a battle, and the marks only this battle writes: a
 *  hull a whale cohort sinks before the lines join (either side's, R-163), and a defender who falls though his side holds the
 *  ground (each cleared before the battle returns, or the unit spliced out). */
export type AUnitInTheBattleAgainstTheDefenders = ArmyInABattle & { _sunk?: boolean; _defDied?: boolean };
/** An item as the War Drum's test reads it: its flag, if it has one (only the War Drum does). */
type AnItemAsTheWarDrumReadsIt = object & { readonly drumTierUp?: unknown };

/** The first stage of the battle against a province's defenders: the set-up, the duel and the sides, to the home
 *  ground and the commander's Archery and Naval. It returns what the later stages read, each final here. */
export function theSetUpTheDuelAndTheSidesOfTheBattleAgainstTheDefenders(
  turnContext: TurnContext,
  c: HeroInABattle,
  prov: ProvinceInABattle,
  neutralGuardHero: HeroInABattle | null | undefined,
) {
  const { G } = turnContext;
  // the Last Rites (B-09e, R-303): whether the field is holy ground whose dead leave no grave, decided as the battle begins
  const theLastRites = theLastRitesOfABattleAsItBegins(G, prov);
  // the attacker and the province as the body's guards read them (each read unguarded below too)
  const theAttackerAsTheGuardsReadHim = asItsGuardReadsIt(c),
    theProvinceAsTheGuardsReadIt = asItsGuardReadsIt(prov);
  turnContext._combatSkillProv = asItsGuardReadsIt(theProvinceAsTheGuardsReadIt?.id) ?? null; // battle-series key (cleared at each loop boundary)
  // a resumed battle is another carry-on round (deadlier); a fresh clash resets the count.
  if (theProvinceAsTheGuardsReadIt) {
    if (theAttackerAsTheGuardsReadHim?._resumeBattle && !c._openingClash)
      prov._carryOnRounds = (prov._carryOnRounds ?? 0) + 1;
    else prov._carryOnRounds = 0;
  }
  const narrative: NarrativeLine[] = [];
  // Battle-scoped psychic negations start clear each battle (set by pre-battle magic below).
  if (theAttackerAsTheGuardsReadHim) {
    c._druidNegated = false;
    c._tacticalNegated = false;
    c._tacticalHalved = false;
    c._tacticalMult = 1;
    c._curseHalveStat = null;
    if (c._massConfusedTurn === G.turn) c._tacticalNegated = true;
  }
  if (neutralGuardHero) {
    neutralGuardHero._druidNegated = false;
    neutralGuardHero._tacticalNegated = false;
    neutralGuardHero._tacticalHalved = false;
    neutralGuardHero._tacticalMult = 1;
    neutralGuardHero._curseHalveStat = null;
    if (neutralGuardHero._massConfusedTurn === G.turn) neutralGuardHero._tacticalNegated = true; // R-162: as a hero's
  }
  // TACTICAL L6 (10%/unit) & War Drum (20%/unit) — decide ONCE, here, which of c's units fight a
  // tier higher this battle.
  if (theAttackerAsTheGuardsReadHim && Array.isArray(c.armies)) {
    const _tac = perkTier(c, 'tactical') > 0,
      _drum = activeItems(c).some((it: AnItemAsTheWarDrumReadsIt | null | undefined) => it?.drumTierUp);
    c.armies.forEach((a: AUnitInTheBattleAgainstTheDefenders | null | undefined) => {
      if (a) {
        a._tacUp =
          _tac &&
          kcRng() < KC_THE_CHANCE_EACH_UNIT_FIGHTS_A_QUALITY_TIER_HIGHER_IN_A_BATTLE.underACommanderWithTactical6;
        a._drumUp = _drum && kcRng() < KC_THE_CHANCE_EACH_UNIT_FIGHTS_A_QUALITY_TIER_HIGHER_IN_A_BATTLE.underTheWarDrum;
      }
    });
  }
  const _cLA = theAttackerAsTheGuardsReadHim?._lightningAdvanceTurn === G.turn; // MARCH L9 Lightning Advance: defenders fight with no terrain / magic / archery this battle
  // an Evil king's Night Attack (R-314): the defenders loose no volley (their commander's Tactical counts half: N3)
  const _cNight = isTheBattleFoughtByNight(turnContext, prov, c.player);
  const armies: AUnitInTheBattleAgainstTheDefenders[] = asItsGuardReadsIt(c.armies) ?? [];
  const defenders: AUnitInTheBattleAgainstTheDefenders[] = asItsGuardReadsIt(prov.neutralDefenders) ?? [];
  // the attacker's realm (none for a hero who serves no realm, as JavaScript reads G.players[null])
  const theAttackersRealm = c.player === null ? undefined : G.players[c.player];
  injectPhantoms(c, realCharOf(turnContext, c)); // PHANTASMAL/PHANTOM HOST: spectral doubles join the fight (removed at battle end)

  // Setup — the deployment is described BEFORE the challenge is issued, so a commander slain in
  // the pre-battle duel is not narrated "standing firm" after they have already fallen. frame HOW
  // the battle began — who advanced, into whose ground — so the report doesn't jump straight into
  // combat with no context. Item: an enemy-OWNED province defended only by its garrison (no
  // commander) must not read like a neutral fight — name the crown that holds it and colour its
  // garrison as theirs.
  const _npcOwnersRealm = prov.owner != null ? G.players[prov.owner] : undefined;
  // R-164 (B-09a): a realm's garrison with no hero to lead it fights with its realm's rules, as a hero's host would: the
  // realm it fights for (none for a province's neutral defenders, or defenders a guard leads)
  const theRealmOfTheGarrison =
    prov.owner != null && prov.owner !== c.player && !neutralGuardHero ? _npcOwnersRealm : undefined;
  const _npcOwnerName = _npcOwnersRealm ? _npcOwnersRealm.name || null : null;
  const _npcHeldBy: TheDefendersOfAProvince = neutralGuardHero
    ? { kind: 'the defenders led by their guard', guardName: neutralGuardHero.name.replace(' (wandering)', '') }
    : _npcOwnerName
      ? { kind: "a realm's garrison with no guard to lead it", ownerName: _npcOwnerName }
      : { kind: 'neutral defenders with no guard to lead them' }; // the prose writes the label (plan P1-12d23)
  // Items 6 & 11: the "moves into … a battle is initiated" line is ALWAYS the first line of a
  // battle report — before terror, flak or any other pre-battle note.
  if (!c._resumeBattle)
    narrate(narrative, {
      kind: 'the attacker moves into a province held by its defenders and a battle is initiated',
      cName: c.name,
      aRealmsHero: c.player != null,
      attackersRealmName: theAttackersRealm?.name,
      provName: prov.name,
      heldByName: _npcHeldBy,
    }); // same opener as PvP
  // Evil Terror: the Terror lying on this province demoralises its defenders, against its realm or that realm's ally
  // (stacking; never spent: B-09f).
  weakenTheDefendersByTheTerrorThere(turnContext, prov, defenders, c.player, narrative);
  narrate(narrative, { kind: 'the battle for a province begins', provName: prov.name });
  {
    const _ic = magicItemsLine(c);
    if (_ic) narrate(narrative, _ic);
  } // commander's magic items in play
  {
    const _kA = kinNarrative(
      armies,
      c,
      c.player != null ? G.players[c.player]?.race : null,
      { kind: "a hero's host in the battle", heroName: c.name },
      c.player != null ? { alignment: G.players[c.player]?.alignment } : null,
    );
    if (_kA) narrate(narrative, _kA); // item 7
    const _kD = kinNarrative(
      defenders,
      neutralGuardHero ?? null,
      prov.owner != null ? G.players[prov.owner]?.race : null,
      { kind: "a province's defenders, whoever leads them", provName: prov.name },
      prov.owner != null ? { alignment: G.players[prov.owner]?.alignment } : null,
    );
    if (_kD) narrate(narrative, _kD);
    // Condottieri (B-09k item 6, R-393): each side's companies the League hired
    const _cA = condottieriNarrative(armies, defenders, { kind: "a hero's host in the battle", heroName: c.name });
    if (_cA) narrate(narrative, _cA);
    const _cD = condottieriNarrative(defenders, armies, {
      kind: "a province's defenders, whoever leads them",
      provName: prov.name,
    });
    if (_cD) narrate(narrative, _cD);
  }
  {
    const _aS = Math.round(
      armies.reduce(
        (t, a: AUnitInTheBattleAgainstTheDefenders | null | undefined) =>
          t +
          (a && !a._phantom
            ? armStr(turnContext, a, c, c.player != null ? G.players[c.player]?.alignment : null, prov.terrain, {
                force: armies,
                enemyForce: defenders,
                isAttacker: true,
                amphibious: !!c._amphibiousAssault,
                coastal: provIsCoastal(G, prov),
              })
            : 0),
        0,
      ),
    ); // 2026-09-18 · 2026-09-23b: same ctx as the battle rows
    narrate(
      narrative,
      forceMarker(
        turnContext,
        {
          kind: 'a hero, with the realm he serves',
          heroName: c.name,
          servesARealm: c.player != null,
          realmName: theAttackersRealm?.name,
        },
        c.player,
        'attacker',
        armies,
        {
          itsVerbs: 'an attack',
          verbIndex: Math.floor(kcRng() * THE_NUMBER_OF_VERBS_AN_ATTACK_IS_TOLD_WITH),
          provName: prov.name,
          armyStrength: _aS,
          tacticalLevel: null,
        },
      ),
    ); // realm named, as in PvP
    // 2026-09-24 (Toby item 2): the defending side's header carries its own post-modifier strength
    // in the SAME format as the attacker's (and as PvP) — terrain, kinship, abilities and the
    // chieftain's own bonuses all counted, before Tactical / battle lines / dice.
    const _dS = Math.round(
      defenders.reduce(
        (t, a: AUnitInTheBattleAgainstTheDefenders | null | undefined) =>
          t +
          (a && !a._phantom
            ? armStr(
                turnContext,
                a,
                neutralGuardHero ?? null,
                prov.owner != null ? G.players[prov.owner]?.alignment : null,
                prov.terrain,
                { force: defenders, enemyForce: armies, isAttacker: false, coastal: provIsCoastal(G, prov) },
              )
            : 0),
        0,
      ),
    );
    if (neutralGuardHero) {
      narrate(
        narrative,
        forceMarker(
          turnContext,
          { kind: "a province's guard at the head of its force", guardName: neutralGuardHero.name },
          null,
          'defender',
          defenders,
          {
            itsVerbs: 'a defence',
            verbIndex: THE_VERB_A_PROVINCES_DEFENDERS_STAND_WITH,
            provName: prov.name,
            armyStrength: _dS,
            tacticalLevel: null,
          },
          { guard: true },
        ),
      );
    } else {
      narrate(
        narrative,
        forceMarker(
          turnContext,
          _npcOwnerName
            ? { kind: "a realm's garrison at a province", ownerName: _npcOwnerName, provName: prov.name }
            : { kind: "a province's own defenders with no one to lead them", provName: prov.name },
          prov.owner ?? null,
          'defender',
          defenders,
          {
            itsVerbs: 'a defence',
            verbIndex: THE_VERB_A_PROVINCES_DEFENDERS_STAND_WITH,
            provName: prov.name,
            armyStrength: _dS,
            tacticalLevel: null,
          },
        ),
      );
    }
  }

  // ── Duel before battle ── Only when the province has a commander to answer for it; leaderless
  // garrisons have nobody to ride out. The guardian's stance comes from their Temper. 2026-09-13:
  // a duel with the local chieftain may advance ONE skill, no more. Scoped with try/finally so a
  // throw inside the duel can never leave the cap latched on for the rest of the turn.
  let _npcDuel;
  turnContext._chieftainDuelGain = neutralGuardHero?._isNeutralGuard ? { used: false } : null;
  try {
    _npcDuel = preBattleDuel(turnContext, c, neutralGuardHero, narrative);
  } finally {
    turnContext._chieftainDuelGain = null;
  }
  const _npcAtkMorale = _npcDuel.atkMorale,
    _npcDefMorale = _npcDuel.defMorale;
  // `|| c.alive===false` — the commander may have been killed in an EARLIER phase (duel,
  // encounter, pursuit, spell) while pinned in this contested province. His host fights on, and
  // must fight on exactly as it would after a pre-battle duel death: no Tactical, Archery, Naval,
  // Druid or spellcraft.
  const atkCmdrSlain = !!_npcDuel.atkSlain || asItsGuardReadsIt(c.alive) === false,
    defCmdrSlain = !!_npcDuel.defSlain;
  // his companies fight without his Druid, as between heroes (R-161): the strength of each unit reads it negated
  if (atkCmdrSlain) c._druidNegated = true;
  if (defCmdrSlain && neutralGuardHero)
    // (the duel slays a defender only where there is one)
    narrate(narrative, {
      kind: 'the guard is slain before his host, and a sergeant of the garrison takes up the banner',
      guardName: neutralGuardHero.name.replace(' (wandering)', ''),
    });
  if (atkCmdrSlain)
    narrate(narrative, {
      kind: 'the attacker is cut down before the lines join, and the eldest captain takes command',
      cName: c.name,
    });
  // below the duel, an attacker slain in single combat is spoken of as the stand-in who took
  // command, not the fallen leader — the setup lines and the death notice above keep the name.
  const cName = atkCmdrSlain ? `${c.name}'s leaderless host` : c.name; // slain → the host acts, not the dead commander
  // The attacker's side as the facts hold it (plan P1-12d23): the record the label above is written from; the prose
  // writes the label (theLabelOfASide). Since P1-12d30 the battle's report lines take it too, since P1-12d31 the lines
  // before the volleys, and since P1-12d32 the sea lift's.
  const atkSide = { heroName: c.name, leaderless: atkCmdrSlain };
  // A slain commander's skills die with them: the stand-in provides no Tactical, Archery, Naval,
  // Druid or spellcraft for the rest of this battle.
  const defHero = defCmdrSlain ? null : (neutralGuardHero ?? null);
  const tactSkill =
    atkCmdrSlain || c._tacticalNegated
      ? 0
      : effStat(turnContext, c, 'tactical', 'in a battle') +
        theLevelsAHerosTitlesAddToHisTacticalInABattle((title) => charMinor(turnContext, c, title));
  // Tactical only applies to land armies (not flying or naval) per AK 4.1.1 Tactical only applies
  // in land provinces AND to land units
  const isLandBattle = prov.terrain !== 'sea';
  // 2026-09-23d: the "📊 X commands: Tactical N (×m to K land units)" line is gone — the Battle-stats
  // ladder names Tactical on the units it reaches, and this line still counted only ground units
  // (flyers take Tactical since 2026-09-23c), so the two disagreed. (Its count of the land units, read by nothing since,
  // went with P1-10b24.)
  // (the line that his Tactical doesn't apply at sea is written in N8, once a Curse has taken effect: R-162)
  // GOOD — Fellowship of the Table (B-09c1): the companions beside a living attacker add to his Tactical (counted in
  // tactSkill above, 'in a battle'); told on land, where Tactical counts. A guard serves no realm: none beside him.
  if (isLandBattle && !atkCmdrSlain && !c._tacticalNegated) {
    const _atkFellows = theTacticalACommandersCompanionsAddInABattle(turnContext, c);
    if (_atkFellows > 0)
      narrate(narrative, { kind: "the attacker's companions stand beside him", atkName: atkSide, levels: _atkFellows });
  }

  // Terrain and defender bonus sd03 Siege Engines: attacker with this discovery reduces defender
  // bonus
  // home ground belongs ONLY to the province's founding owner — their own garrison defending it
  // (×1.2, i.e. ×1.5 total with the defender's edge), or the founder attacking to win their
  // captured capital back (×1.5). Any other holder gets nothing. R-164 (B-09a): the home's ×1.2 is folded into the
  // defenders' edge before the siege, as between heroes, so the attacker's siegecraft cuts it too.
  const _founderN = homeFounderOf(G, prov.id);
  const isHome = _founderN != null && prov.owner === _founderN;
  const atkHome = _founderN != null && c.player === _founderN && prov.owner !== _founderN;
  let defBonus: number =
    KC_THE_DEFENDERS_EDGE_AND_A_REALMS_HOME_GROUND_IN_A_BATTLE.theDefendersEdge *
    (isHome ? KC_THE_DEFENDERS_EDGE_AND_A_REALMS_HOME_GROUND_IN_A_BATTLE.aRealmHoldingItsHomeProvince : 1); // sd03 Siege Engines is now an ordinary `siege` effect (below)
  {
    const _sg = whatARealmsDiscoveriesAddToASiege(theAttackersRealm, {
      theAttackersUnits: asItsGuardReadsIt(c.armies) ?? [],
    });
    if (_sg > 0) {
      defBonus = Math.max(1, defBonus - _sg);
      narrate(narrative, {
        kind: "the attacker's siegecraft wears down the defenders' fortifications",
        atkName: atkSide,
        siegecraft: _sg,
      });
    }
  } // rd09 / ro10
  // GOOD — Shield of the Realm: ×1.5 to the defence of any province the Good player OWNS, a lone garrison's too (R-164),
  // multiplied with the position's other factors (R-258). (the alignment abilities' registry's runner, P1-19au2; B-09b)
  if (prov.owner != null && prov.owner !== c.player) {
    const _shieldOfTheRealm = theFactorARealmsAlignmentStrengthensItsDefenceOfItsOwnGroundBy(
      G.players[prov.owner]?.alignment,
    );
    if (_shieldOfTheRealm !== null) {
      defBonus *= _shieldOfTheRealm;
      narrate(narrative, { kind: 'the defenders of a province defend ground held justly', provName: prov.name });
    }
    // DIVINE — Holy defence (B-09d, R-284): the defenders of a consecrated province of the owner's realm, a lone
    // garrison too (R-164), against any attacker, multiplied with the position's other factors (R-258)
    const theOwnersRealm = G.players[prov.owner];
    const _holyDefence = isConsecrated(theOwnersRealm, prov.id)
      ? theFactorARealmsAlignmentStrengthensItsDefenceOfItsConsecratedGroundBy(theOwnersRealm?.alignment)
      : null;
    if (_holyDefence !== null) {
      defBonus *= _holyDefence;
      narrate(narrative, { kind: 'the defenders of a province defend holy ground', provName: prov.name });
    }
  }
  // The attacker's items at the defenders' fortifications: the items' registry's "strength: the defenders'
  // fortifications" (plan P1-19n: his siege mastery). Against neutral guards no defender's items are read.
  {
    const _fort = theDefendersFortificationsAfterTheCommandersItems(
      { theDefendersFightAtTheirHome: false },
      { theAttackersItems: () => activeItems(c) },
      defBonus,
    );
    defBonus = _fort.theBonus;
    for (const _line of _fort.theLines)
      if (_line === "the attacker's siege mastery halves the defenders' fortifications")
        narrate(narrative, {
          kind: "the attacker's siege mastery halves the defenders' fortifications",
          atkName: atkSide,
        });
  }
  // (The Wyverns' cut to a neutral defence's bonus, Dread's stand-in here, was retired with the unit
  // abilities, 2026-10-11: Terror From Above bears on the strongest front unit, in battleFaceSide.)
  // (the home ground, above, in the defenders' edge)
  if (isHome) narrate(narrative, { kind: 'the defenders fight on home soil' });
  if (atkHome)
    narrate(narrative, {
      kind: "the attacker fights to win back his realm's capital",
      atkName: atkSide,
      provName: prov.name,
    });
  {
    const _dOwn =
      prov.owner != null && prov.owner !== c.player
        ? theShareARealmsDiscoveriesFortifyItsOwnGroundBy(G.players[prov.owner], {
            isItTheRealmsHome: () => homeFounderOf(G, prov.id) === prov.owner,
          })
        : 0;
    if (_dOwn > 0) {
      defBonus *= 1 + _dOwn;
      narrate(narrative, {
        kind: "the defender's realm holds its own ground the harder",
        defName: { kind: 'the realm that holds the province', realmName: _npcOwnersRealm?.name },
        ownGroundDefencePct: dispFloor(_dOwn * 100),
      });
    }
  } // defOwn discoveries
  const atkHomeBonus = atkHome
    ? KC_THE_DEFENDERS_EDGE_AND_A_REALMS_HOME_GROUND_IN_A_BATTLE.aRealmRetakingItsHomeProvince
    : 1;

  // Calculate strengths with some narrative
  const MISSILE_ARMIES = new Set(KC_UNIT_CLASS.missile);
  // the skills' labels, read by any school a plan names
  const skillLabels: Readonly<Partial<Record<string, string>>> = SKILL_LABELS;
  const archSkillAtk = atkCmdrSlain ? 0 : effStat(turnContext, c, 'archery');
  const archMissileBonus = 1 + archSkillAtk * ARCHERY_MISSILE_PCT; // 2026-09-23b (Toby): Archery lifts missile units +5%/level · sd07 Fire Arrows is a `unitStr` missile effect (armStr)
  const navalSkillAtk = atkCmdrSlain ? 0 : effStat(turnContext, c, 'naval'); // (a Curse withers it in N8, R-162)
  const _provCoastal = provIsCoastal(G, prov); // Sea Giants' Tidal Might
  const playerAlign = theAlignmentARealmReadsAs(theAttackersRealm?.alignment);
  return {
    G,
    theAttackerAsTheGuardsReadHim,
    narrative,
    _cLA,
    _cNight,
    armies,
    defenders,
    theAttackersRealm,
    _npcAtkMorale,
    _npcDefMorale,
    atkCmdrSlain,
    cName,
    atkSide,
    defHero,
    tactSkill,
    isLandBattle,
    defBonus,
    atkHomeBonus,
    theRealmOfTheGarrison,
    MISSILE_ARMIES,
    skillLabels,
    archSkillAtk,
    archMissileBonus,
    navalSkillAtk,
    _provCoastal,
    playerAlign,
    theLastRites,
  };
}
