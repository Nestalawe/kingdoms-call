// The battle between two heroes' hosts (combatVsChar, src/engine/battle/battles-between-heroes.ts), its first stage,
// B-06bf: the set-up and the titles' merit tally (the battle proof's H0), the duel before the battle (H1), and the
// sides (H2: Shield of the Realm, the zeal, Consecrate's seizure, home and the front's width, to each commander's Archery
// and Naval), moved here as they were, the same statements in the same order. combatVsChar calls it first and hands
// what it returns to the later stages, which take, under the same names, what they read. Each value it hands on is
// final here but two: the front's width, which the scout's deploy changes in a later stage (so H5 holds its own `let`
// of it, from the width rolled here, and hands on the deploy's), and the titles' merit tally, which `_tallyLost` (made
// here) writes from the later stages (so it is the battle's state, handed on by reference). The battle proof
// (tools/proof/README.md, section 8) finds H1's and H2's anchors in this file; the draws above H1's (the tiers that
// fight) have no anchor above them here, so they count under the caller's line, H0, as they did.
//
// The battle's state: every `let` the battle declared in combatVsChar, before its five stages, each a file of this
// folder (B-06bf to B-06bj: h0-to-h2-…, h3-…, h4-…, h5-to-h7-… and h8-to-h10-…, each named by the battle proof's
// stages it holds, H0 to H10), called in order from combatVsChar: the stage file that writes it and those that read it.
// A `let` final within the stage that writes it is handed on as a value; one a later stage still writes after another
// reads it is shared by reference, in the battle's state (below).
//
// | let | written in | read in | how the stages share it |
// |---|---|---|---|
// | `_mAtkLost`, `_mDefLost` (the titles' merit tally) | h0-to-h2 (H0: made, with `_tallyLost`), h4 (H4) and h8-to-h10 (H10), each by calling `_tallyLost` | h8-to-h10 (H10: the statistics' record, the battle's return) | the battle's state, `theBattlesState` (B-06bf) |
// | `atkTact`, `defTact` | h0-to-h2 (H0; H1: a commander slain in the duel), h3 (a Curse halves it, R-162) | h0-to-h2 (H0), h5-to-h7 (H5, H7), h8-to-h10 (H9), the command stage's builders | a value, final after H3 |
// | `atkTactBonus`, `defTactBonus` | h0-to-h2 (H0, H1: a commander slain in the duel), h3 (a Curse) | h5-to-h7 (H7), the command stage's builders | a value, final after H3 |
// | `defBonus` | h0-to-h2 (H1: made, Siege; H2: Shield of the Realm, the realm's own ground, the commanders' items) | h5-to-h7 (H5), h8-to-h10 (H9) | a value, final after H2 |
// | `_defFanPct` | h0-to-h2 (H2: made) | h0-to-h2 (H2) | the first stage's own |
// | `pvpFront` (the front's width) | h0-to-h2 (H2: rolled), h5-to-h7 (H5: the scout's deploy) | h4 (H4), h5-to-h7 (H5, H7), h8-to-h10 (H9) | a value: H4 is handed the width rolled in H2 (nothing changes it before H5); h5-to-h7's own `let` from it, its deploy's width handed on (B-06bi), final there |
// | `atkNav`, `defNav` | h0-to-h2 (H2: made), h3 (a Curse halves it, R-162) | h0-to-h2 (H2), the command stage's builders | a value, final after H3 |
// | `atkOrd`, `defOrd` (the mastery orders) | h5-to-h7 (H5) | h5-to-h7 (H5), h8-to-h10 (H9) | h5-to-h7's own, then a value, final there (B-06bi) |
// | `_stayLo`, `_stayWi` | h8-to-h10 (H9: `_wantsToStay`) | h8-to-h10 (H9) | the last stage's own (B-06bj) |
// | `_heldField` | h8-to-h10 (H9) | h8-to-h10 (H9) | the last stage's own (B-06bj) |
// | `defFriendlyAdj`, `atkFriendlyAdj` | h8-to-h10 (H9) | h8-to-h10 (H9) | the last stage's own (B-06bj) |
//
// So the state the stages share by reference is the titles' merit tally alone; the rest are values once their stage is
// done, or a stage's own; h3-… declares none. The objects the stages share (the narrative, the two hosts, the
// province, the commanders) are handed on as they are, never copied.
//
// The command stage's builders (`_pvpCtx`, `_pvpCmd`, `_pvpRow`: each unit's strength on the ground with its
// commander's Archery, Naval or Tactical and Illusory Terrain) stood in H2's text; they are a file of their own beside
// the stages (the-command-stages-builders-…, B-06bh), made in H4 once Illusory Terrain's two flags, which `_pvpCmd`
// reads, are set. H4 calls `_pvpRow` and hands it on; H9 calls it. They draw no die.
import {
  isTheBattleFoughtByNight,
  theTacticalTheDefendingCommanderCountsByNight,
} from '../a-battle-fought-by-night.ts';
import { theLastRitesOfABattleAsItBegins } from '../../graves.ts';
import { theAlignmentARealmReadsAs } from '../../rules-on-plain-values/the-alignment-a-realm-reads-as-its-own-or-the-one-a-realm-of-none-reads-as.ts';
import {
  KC_A_COMMANDERS_TACTICAL_AND_NAVAL_IN_A_BATTLE,
  KC_THE_CHANCE_EACH_UNIT_FIGHTS_A_QUALITY_TIER_HIGHER_IN_A_BATTLE,
  KC_THE_DEFENDERS_EDGE_AND_A_REALMS_HOME_GROUND_IN_A_BATTLE,
  KC_UNIT_CLASS,
} from '../../../content/kingdoms-call-data.ts';
import { kcRng } from '../../rng.ts';
import {
  theDefendersFortificationsAfterTheCommandersItems,
  theItemThatLiftsTheHomeDefence,
} from '../../rules/the-registry-of-magic-item-effects.ts';
import {
  theChanceOfZealOfASide,
  theFactorARealmsAlignmentStrengthensItsDefenceOfItsAllysGroundBy,
  theFactorARealmsAlignmentStrengthensItsDefenceOfItsOwnGroundBy,
  theFactorARealmsAlignmentStrengthensItsDefenceOfItsConsecratedGroundBy,
  theFactorARealmsAlignmentStrengthensACompanyItsCommanderLeadsBy,
  theFactorZealLiftsASideBy,
  theStrengthsARealmsAlignmentGivesASidesWholeForce,
} from '../../rules/the-registry-of-alignment-abilities.ts';
import { theFavourOfTheOldGods } from '../../rules-on-plain-values/the-ritual-sites-a-pagan-realm-wakes-holds-and-may-use.ts';
import { featDiscovered } from '../../sight/heroes-in-sight-features-discovered-and-army-size-bands.ts';
import { rollBattleWidth } from '../lines.ts';
import { ARCHERY_MISSILE_PCT } from '../ladder.ts';
import { homeFounderOf } from '../../grand-design.ts';
import { areAllied, areEnemies } from '../../realms/relations-and-captures.ts';
import { activeItems } from '../../items/equipment.ts';
import { dispFloor } from '../../rules-on-plain-values/a-number-shown-to-a-player-rounded-down.ts';
import { applyWraithTouch, injectPhantoms } from '../../world/map-helpers.ts';
import { perkTier } from '../../titles/perks.ts';
import {
  theShareARealmsDiscoveriesFortifyItsOwnGroundBy,
  whatARealmsDiscoveriesAddToASidesFanaticism,
  whatARealmsDiscoveriesAddToASiege,
} from '../../rules/the-registry-of-discovery-effects.ts';
import { noteFieldBattle, recordBattleCmdrs } from '../../turn/mercenary-ids-and-battle-records.ts';
import { charMinor } from '../../titles/title-holders-and-battle-merit.ts';
import { theLevelsAHerosTitlesAddToHisTacticalInABattle } from '../../rules/the-registry-of-the-minor-titles-perks.ts';
import { effStat } from '../../heroes/effective-skills-and-hidden-heroes.ts';
import {
  armStr,
  condottieriNarrative,
  kinNarrative,
  provIsCoastal,
  theBonusACommandersTacticalGivesHisHost,
} from '../terrain-and-unit-strength.ts';
import { realCharOf } from '../best-commander.ts';
import { theTacticalACommandersCompanionsAddInABattle } from '../the-tactical-a-commanders-companions-add-in-a-battle.ts';
import { forceMarker } from '../battle-report-lines-and-force-markers.ts';
import { weakenTheDefendersByTheTerrorThere } from '../evil-terror.ts';
import {
  isConsecrated,
  theBlightedProvincesARealmHoldsInTheWorld,
} from '../../world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts';
import { ensureEncounterPlan } from '../../personal-combat/speed-encounter-plans-and-combatants.ts';
import { magicItemsLine } from '../../personal-combat/duels-and-character-encounters.ts';
import { preBattleDuel } from '../pre-battle-duels.ts';
import { narrate } from '../../turn/events-and-their-audiences.ts';
import {
  THE_LINE_OF_A_SIDES_WHOLE_FORCE_FACTOR,
  THE_VERB_A_HERO_ATTACKS_A_HEROS_HOST_WITH,
  THE_VERB_A_HERO_HOLDS_A_PROVINCE_WITH,
} from '../the-facts-a-battles-lines-record.ts';
import type { NarrativeLine } from '../../turn/events-and-their-audiences.ts';
import type { HowAForceComesOnInItsHeader } from '../the-facts-a-battles-lines-record.ts';
import type { ArmyInABattle, HeroInABattle, ProvinceInABattle } from '../../army-tables.ts';
import type { TurnContext } from '../../turn/context.ts';
import { asItsGuardReadsIt } from '../../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';

/** An item as the War Drum's test reads it: its flag, if it has one (only the War Drum does). */
type AnItemAsTheWarDrumReadsIt = object & { readonly drumTierUp?: unknown };

/** The battle's state: what its stages share by reference, each field written by one stage and read by a later one
 *  (the table above). The titles' merit tally: the units each side has lost, counted once a unit (`_tallyLost`). */
export interface TheStateTheStagesOfTheBattleBetweenHeroesShare {
  _mAtkLost: number;
  _mDefLost: number;
}

/** The first stage of the battle between two heroes' hosts: the set-up, the duel and the sides, to the front's width
 *  and each commander's Archery and Naval. It returns what the later stages read, each final here but the front's
 *  width, and the battle's state. */
export function theSetUpTheDuelAndTheSidesOfTheBattleBetweenHeroes(
  turnContext: TurnContext,
  atk: HeroInABattle,
  def: HeroInABattle,
  prov: ProvinceInABattle,
) {
  const { G } = turnContext;
  // the Last Rites (B-09e, R-303): whether the field is holy ground whose dead leave no grave, decided as the battle begins
  const theLastRites = theLastRitesOfABattleAsItBegins(G, prov);
  // the two heroes and the province as the body's guards read them (each read unguarded below too)
  const theAttackerAsTheGuardsReadHim = asItsGuardReadsIt(atk),
    theDefenderAsTheGuardsReadHim = asItsGuardReadsIt(def),
    theProvinceAsTheGuardsReadIt = asItsGuardReadsIt(prov);
  turnContext._combatSkillProv = asItsGuardReadsIt(theProvinceAsTheGuardsReadIt?.id) ?? null; // battle-series key (cleared at each loop boundary)
  // a resumed battle is another carry-on round (deadlier); a fresh clash resets the count.
  if (theProvinceAsTheGuardsReadIt) {
    if (theAttackerAsTheGuardsReadHim?._resumeBattle && !atk._openingClash)
      prov._carryOnRounds = (prov._carryOnRounds ?? 0) + 1;
    else prov._carryOnRounds = 0;
  }
  ensureEncounterPlan(turnContext, atk);
  ensureEncounterPlan(turnContext, def); // bots/NPCs get auto battle-magic + duel tactics
  // Record both sides' commanders for this province/phase BEFORE any fighting (a duel death or a
  // nested processOrder can clobber _logCtx mid-battle). atk/def are pooled copies but keep the
  // real commander's id, so the per-player report can file the battle under either player's hero.
  recordBattleCmdrs(turnContext, theProvinceAsTheGuardsReadIt?.id, asItsGuardReadsIt(turnContext._logCtx)?.phase, [
    theAttackerAsTheGuardsReadHim?.id,
    theDefenderAsTheGuardsReadHim?.id,
  ]);
  const _fieldIds = noteFieldBattle(turnContext, atk, def, prov); // one battle per phase, for both sides (item 7)
  // TACTICAL L6 (10%/unit) & War Drum (20%/unit) — decide ONCE per side which units fight a tier
  // higher this battle.
  [atk, def].forEach((_ld: HeroInABattle | null | undefined) => {
    if (_ld && Array.isArray(_ld.armies)) {
      const _tac = perkTier(_ld, 'tactical') > 0,
        _drum = activeItems(_ld).some((it: AnItemAsTheWarDrumReadsIt | null | undefined) => it?.drumTierUp);
      _ld.armies.forEach((a: ArmyInABattle | null | undefined) => {
        if (a) {
          a._tacUp =
            _tac &&
            kcRng() < KC_THE_CHANCE_EACH_UNIT_FIGHTS_A_QUALITY_TIER_HIGHER_IN_A_BATTLE.underACommanderWithTactical6;
          a._drumUp =
            _drum && kcRng() < KC_THE_CHANCE_EACH_UNIT_FIGHTS_A_QUALITY_TIER_HIGHER_IN_A_BATTLE.underTheWarDrum;
        }
      });
    }
  });
  const narrative: NarrativeLine[] = [];
  const _atkLA = theAttackerAsTheGuardsReadHim?._lightningAdvanceTurn === G.turn; // MARCH L9 Lightning Advance
  // an Evil king's Night Attack (R-314): the defender looses no volley, and counts his Tactical at half
  const _atkNight = isTheBattleFoughtByNight(turnContext, prov, atk.player);
  if (_atkLA) {
    (asItsGuardReadsIt(def.armies) ?? []).forEach((a: ArmyInABattle | null | undefined) => {
      if (a) a._laNoTerrain = true;
    });
    narrate(narrative, {
      kind: "the attacker's lightning advance catches the defender unready",
      atkName: atk.name,
      defName: def.name,
    });
  }
  applyWraithTouch(asItsGuardReadsIt(atk.armies) ?? [], asItsGuardReadsIt(def.armies) ?? [], narrative);
  applyWraithTouch(asItsGuardReadsIt(def.armies) ?? [], asItsGuardReadsIt(atk.armies) ?? [], narrative); // Wraith's Touch
  injectPhantoms(atk, realCharOf(turnContext, atk));
  injectPhantoms(def, realCharOf(turnContext, def)); // PHANTASMAL/PHANTOM HOST: spectral doubles join the fight (removed at battle end)
  // Battle-scoped psychic negations start clear each battle (set by pre-battle magic below).
  if (theAttackerAsTheGuardsReadHim) {
    atk._druidNegated = false;
    atk._tacticalNegated = false;
    atk._tacticalHalved = false;
    atk._tacticalMult = 1;
    atk._curseHalveStat = null;
    if (atk._massConfusedTurn === G.turn) atk._tacticalNegated = true;
  }
  if (theDefenderAsTheGuardsReadHim) {
    def._druidNegated = false;
    def._tacticalNegated = false;
    def._tacticalHalved = false;
    def._tacticalMult = 1;
    def._curseHalveStat = null;
    if (def._massConfusedTurn === G.turn) def._tacticalNegated = true;
  }
  const atkArmies: ArmyInABattle[] = asItsGuardReadsIt(atk.armies) ?? [];
  const defArmies: ArmyInABattle[] = asItsGuardReadsIt(def.armies) ?? [];
  // each hero's realm (none for a hero who serves no realm, as JavaScript reads G.players[null])
  const theAttackersRealm = atk.player === null ? undefined : G.players[atk.player],
    theDefendersRealm = def.player === null ? undefined : G.players[def.player];
  // ── TITLE MERIT casualty tally ────
  // army arrays AFTER this function returned — but every branch below ends with
  // `atk.armies=atkArmies.filter(a=>!a._died…)`, so the caller only ever saw SURVIVORS. Both
  // casualty counts were therefore always 0, tm.marshal never left 0, and computeStandings
  // requires merit > 0 to hand out the Title. The battle now reports its own losses.
  // `atkArmies`/`defArmies` keep pointing at the ORIGINAL arrays (filter returns a new one), so a
  // sweep at the end sees every _died flag; the naval branch SPLICES in place, so it tallies
  // first. Phantom copies are illusions and are never counted as real losses.
  const theBattlesState: TheStateTheStagesOfTheBattleBetweenHeroesShare = { _mAtkLost: 0, _mDefLost: 0 };
  const _tallyLost = () => {
    atkArmies.forEach((a: ArmyInABattle | null | undefined) => {
      if (a?._died && !a._phantom && !a._meritTallied) {
        a._meritTallied = true;
        theBattlesState._mAtkLost++;
      }
    });
    defArmies.forEach((a: ArmyInABattle | null | undefined) => {
      if (a?._died && !a._phantom && !a._meritTallied) {
        a._meritTallied = true;
        theBattlesState._mDefLost++;
      }
    });
  };
  let atkTact = atk._tacticalNegated
    ? 0
    : effStat(turnContext, atk, 'tactical', 'in a battle') +
      theLevelsAHerosTitlesAddToHisTacticalInABattle((title) => charMinor(turnContext, atk, title));
  let defTact = def._tacticalNegated
    ? 0
    : // an Evil king's Night Attack: the defending commander counts his Tactical at half (R-314)
      theTacticalTheDefendingCommanderCountsByNight(
        turnContext,
        prov,
        atk.player,
        effStat(turnContext, def, 'tactical', 'in a battle') +
          theLevelsAHerosTitlesAddToHisTacticalInABattle((title) => charMinor(turnContext, def, title)),
      );
  // Tactical bonus only applies in land provinces
  const isPvPSea = prov.terrain === 'sea';
  let atkTactBonus = theBonusACommandersTacticalGivesHisHost(atkTact, !isPvPSea); // cap ×2.0
  let defTactBonus = theBonusACommandersTacticalGivesHisHost(defTact, !isPvPSea); // cap ×2.0

  // frame how the battle began for PvP too — who advanced, into whose province.
  const _pvpOwnersRealm = prov.owner != null ? G.players[prov.owner] : undefined;
  const _pvpHeldBy = _pvpOwnersRealm ? _pvpOwnersRealm.name : (theDefendersRealm?.name ?? '') || def.name;
  if (!atk._resumeBattle)
    narrate(narrative, {
      kind: 'the attacker moves into the province and a battle is initiated',
      atkName: atk.name,
      attackersRealmName: theAttackersRealm?.name,
      provName: prov.name,
      heldByName: _pvpHeldBy,
    });
  narrate(narrative, { kind: 'the battle for a province begins', provName: prov.name });
  {
    const _ia = magicItemsLine(atk),
      _id = magicItemsLine(def);
    if (_ia) narrate(narrative, _ia);
    if (_id) narrate(narrative, _id);
  } // item 5
  {
    const _kA = kinNarrative(
      atkArmies,
      atk,
      (theAttackersRealm?.race ?? '') || null,
      { kind: "a hero's host in the battle", heroName: atk.name },
      theAttackersRealm,
    );
    if (_kA) narrate(narrative, _kA); // item 7
    const _kD = kinNarrative(
      defArmies,
      def,
      (theDefendersRealm?.race ?? '') || null,
      { kind: "a hero's host in the battle", heroName: def.name },
      theDefendersRealm,
    );
    if (_kD) narrate(narrative, _kD);
    // Condottieri (B-09k item 6, R-393): each side's companies the League hired
    const _cA = condottieriNarrative(atkArmies, defArmies, { kind: "a hero's host in the battle", heroName: atk.name });
    if (_cA) narrate(narrative, _cA);
    const _cD = condottieriNarrative(defArmies, atkArmies, { kind: "a hero's host in the battle", heroName: def.name });
    if (_cD) narrate(narrative, _cD);
  }
  // each side's army strength on the ground: every per-unit modifier (terrain, kinship, Dwarven
  // Bulwark, unit abilities, Druid bond…) — before Tactical, battle lines, force-wide multipliers
  // and the dice. 2026-09-23b: now built with the SAME ctx the battle uses (it had none, so a
  // defending Dwarven host showed 32 here and fought from 48); it equals the ladder's "Units" stage
  // before any pre-battle volleys or spells land.
  // Each side's header (its Tactical among it): a Curse cast before the battle withers it in H3 (R-162), so the stages
  // hand it on.
  const theHeaders: { attacker: HowAForceComesOnInItsHeader | null; defender: HowAForceComesOnInItsHeader | null } = {
    attacker: null,
    defender: null,
  };
  {
    const _dcC = provIsCoastal(G, prov);
    const _aS = Math.round(
      atkArmies.reduce(
        (t, a: ArmyInABattle | null | undefined) =>
          t +
          (a && !a._phantom
            ? armStr(turnContext, a, atk, theAttackersRealm?.alignment, prov.terrain, {
                force: atkArmies,
                enemyForce: defArmies,
                isAttacker: true,
                amphibious: !!atk._amphibiousAssault,
                coastal: _dcC,
              })
            : 0),
        0,
      ),
    );
    const _dS = Math.round(
      defArmies.reduce(
        (t, a: ArmyInABattle | null | undefined) =>
          t +
          (a && !a._phantom
            ? armStr(turnContext, a, def, def.player != null ? theDefendersRealm?.alignment : null, prov.terrain, {
                force: defArmies,
                enemyForce: atkArmies,
                isAttacker: false,
                coastal: _dcC,
              })
            : 0),
        0,
      ),
    );
    theHeaders.attacker = {
      itsVerbs: 'an attack',
      verbIndex: THE_VERB_A_HERO_ATTACKS_A_HEROS_HOST_WITH,
      provName: prov.name,
      armyStrength: _aS,
      tacticalLevel: atkTact,
    };
    narrate(
      narrative,
      forceMarker(
        turnContext,
        {
          kind: 'a hero, with the realm he serves',
          heroName: atk.name,
          servesARealm: atk.player != null,
          realmName: theAttackersRealm?.name,
        },
        atk.player,
        'attacker',
        atkArmies,
        theHeaders.attacker,
      ),
    );
    theHeaders.defender = {
      itsVerbs: 'a defence',
      verbIndex: THE_VERB_A_HERO_HOLDS_A_PROVINCE_WITH,
      provName: prov.name,
      armyStrength: _dS,
      tacticalLevel: defTact,
    };
    narrate(
      narrative,
      forceMarker(
        turnContext,
        {
          kind: 'a hero, with the realm he serves',
          heroName: def.name,
          servesARealm: def.player != null,
          realmName: theDefendersRealm?.name,
        },
        def.player,
        'defender',
        defArmies,
        theHeaders.defender,
      ),
    );
  }
  // Evil Terror: the Terror lying on this province demoralises whoever defends it, against its realm or that realm's
  // ally (stacking; never spent: B-09f).
  weakenTheDefendersByTheTerrorThere(turnContext, prov, defArmies, atk.player, narrative);

  // ── DUEL BEFORE BATTLE (Adventurer Kings rules) ── A commander challenges to a duel if their
  // encounter plan contains an aggressive action (Melee/Fire Arrow/Cast offensive spell) AND no
  // Flee anywhere in the plan. To REFUSE a challenge, the FIRST tactic must be Flee. Flee
  // anywhere else means the commander fights the duel first, then flees. Any Flee in the plan
  // means they won't challenge. Flee always works but reduces that commander's troops by 25%.
  // Otherwise one commander is slain and the loser's troops are reduced by 25%. ── The challenge
  // to single combat ── Driven entirely by each commander's Duel Stance, set in the player
  // portal.
  const _duelOutcome = preBattleDuel(turnContext, atk, def, narrative);
  const atkMorale = _duelOutcome.atkMorale,
    defMorale = _duelOutcome.defMorale;
  // `||.alive===false` — see combatVsNPC: either commander may already be dead, leading a
  // leaderless host into a battle that has run over from an earlier phase.
  const atkCmdrSlain = !!_duelOutcome.atkSlain || asItsGuardReadsIt(atk.alive) === false;
  const defCmdrSlain = !!_duelOutcome.defSlain || asItsGuardReadsIt(def.alive) === false;
  // A commander slain in the duel takes their skills to the grave: the host fights on under the
  // senior surviving captain — demoralised (handled above), and with no Tactical, Archery, Naval,
  // Druid or spellcraft for this battle. Their surviving armies are dispersed AFTER the battle
  // (garrison / retreat / mercenaries) by the end-of-phase fallen-commander sweep.
  if (atkCmdrSlain) {
    narrate(narrative, {
      kind: 'the attacker is cut down before the lines join, and a captain takes command',
      atkName: atk.name,
    });
    atkTact = 0;
    atkTactBonus = 1;
    atk._druidNegated = true;
    atk._tacticalNegated = true;
  }
  if (defCmdrSlain) {
    narrate(narrative, {
      kind: 'the defender is slain before his army, and a veteran takes command',
      defName: def.name,
    });
    defTact = 0;
    defTactBonus = 1;
    def._druidNegated = true;
    def._tacticalNegated = true;
  }

  // once a commander falls in the pre-battle duel, the rest of the report must not keep speaking
  // of "their" forces — the host now answers to the stand-in who took up the banner. These
  // display names are used everywhere below the duel; before the duel (deployment, the duel
  // itself, the death notice) the real names still stand.
  const atkName = atkCmdrSlain ? `${atk.name}'s leaderless host` : atk.name; // item 12
  const defName = defCmdrSlain ? `${def.name}'s leaderless host` : def.name; // item 12
  // Each side as the facts hold it (plan P1-12d22): the record the label above is written from; the prose writes the
  // label (theLabelOfASide). Since P1-12d30 the battle's report lines take it too, since P1-12d31 the pursuit lines, and
  // since P1-12d32 the sea lift's.
  const atkSide = { heroName: atk.name, leaderless: atkCmdrSlain };
  const defSide = { heroName: def.name, leaderless: defCmdrSlain };
  // GOOD — Fellowship of the Table (B-09c1): the companions beside a living commander add to his Tactical (counted in
  // atkTact and defTact above, 'in a battle'); told on land, where Tactical counts
  if (!isPvPSea) {
    const _atkFellows =
      atkCmdrSlain || atk._tacticalNegated ? 0 : theTacticalACommandersCompanionsAddInABattle(turnContext, atk);
    if (_atkFellows > 0)
      narrate(narrative, { kind: "the attacker's companions stand beside him", atkName: atkSide, levels: _atkFellows });
    const _defFellows =
      defCmdrSlain || def._tacticalNegated ? 0 : theTacticalACommandersCompanionsAddInABattle(turnContext, def);
    if (_defFellows > 0)
      narrate(narrative, { kind: "the defender's companions stand beside him", defName: defSide, levels: _defFellows });
  }

  // No challenge issued: nobody is shamed and no duel is fought, whatever the stances were.

  // Province and defender bonuses Item 4: home ground belongs ONLY to the province's founding
  // owner — defending their own capital (×1.2, ×1.5 total with the defender's edge) or attacking
  // to win it back (×1.5).
  const _founderP = homeFounderOf(G, prov.id);
  const isHome = _founderP != null && def.player === _founderP && prov.owner === _founderP;
  const atkHomeP = _founderP != null && atk.player === _founderP && prov.owner !== _founderP;
  const atkHomeBonusP = atkHomeP
    ? KC_THE_DEFENDERS_EDGE_AND_A_REALMS_HOME_GROUND_IN_A_BATTLE.aRealmRetakingItsHomeProvince
    : 1;
  if (atkHomeP)
    narrate(narrative, {
      kind: "the attacker fights to win back his realm's capital",
      atkName: atkSide,
      provName: prov.name,
    });
  let defBonus =
    KC_THE_DEFENDERS_EDGE_AND_A_REALMS_HOME_GROUND_IN_A_BATTLE.theDefendersEdge *
    (isHome ? KC_THE_DEFENDERS_EDGE_AND_A_REALMS_HOME_GROUND_IN_A_BATTLE.aRealmHoldingItsHomeProvince : 1);
  // sd03 Siege Engines (and the race `siege` discoveries rd09 / ro10) — previously sd03 was
  // honoured only in battles against neutral guards, never in realm-vs-realm battles.
  {
    const _sg = whatARealmsDiscoveriesAddToASiege(theAttackersRealm, { theAttackersUnits: atkArmies });
    if (_sg > 0) {
      defBonus = Math.max(1, defBonus - _sg);
      narrate(narrative, {
        kind: "the attacker's siegecraft wears down the defenders' fortifications",
        atkName: atkSide,
        siegecraft: _sg,
      });
    }
  }
  // GOOD — Shield of the Realm: ×1.5 when a Good player defends a province they own (the alignment abilities'
  // registry's runner, P1-19au2; B-09b), multiplied with the position's other factors (R-258).
  if (prov.owner === def.player) {
    const _shieldOfTheRealm = theFactorARealmsAlignmentStrengthensItsDefenceOfItsOwnGroundBy(
      theDefendersRealm?.alignment,
    );
    if (_shieldOfTheRealm !== null) {
      defBonus *= _shieldOfTheRealm;
      narrate(narrative, { kind: "the defender's host defends ground held justly", defName: defSide });
    }
    // DIVINE — Holy defence (B-09d, R-284): a host defending a consecrated province of its own realm, against any
    // attacker, multiplied with the position's other factors (R-258)
    const _holyDefence = isConsecrated(theDefendersRealm, prov.id)
      ? theFactorARealmsAlignmentStrengthensItsDefenceOfItsConsecratedGroundBy(theDefendersRealm?.alignment)
      : null;
    if (_holyDefence !== null) {
      defBonus *= _holyDefence;
      narrate(narrative, { kind: "the defender's host defends holy ground", defName: defSide });
    }
  }
  // GOOD — a host of a Good realm or of its ally defending the other's province, against a realm at war with both, at
  // the row's factor (B-09c2 item 11), multiplied with the position's other factors (R-258); asked of both realms'
  // alignments, the defender's and the owner's
  const theProvincesOwner = prov.owner;
  if (
    theProvincesOwner != null &&
    def.player != null &&
    def.player !== theProvincesOwner &&
    areAllied(turnContext, def.player, theProvincesOwner) &&
    areEnemies(turnContext, def.player, atk.player) &&
    areEnemies(turnContext, theProvincesOwner, atk.player)
  ) {
    const _theAllysGround = theFactorARealmsAlignmentStrengthensItsDefenceOfItsAllysGroundBy(
      theDefendersRealm?.alignment,
      G.players[theProvincesOwner]?.alignment,
    );
    if (_theAllysGround !== null) {
      defBonus *= _theAllysGround;
      narrate(narrative, {
        kind: "the defender's host defends its ally's ground",
        defName: defSide,
        provName: prov.name,
      });
    }
  }
  {
    const _dOwnP =
      prov.owner != null && prov.owner === def.player
        ? theShareARealmsDiscoveriesFortifyItsOwnGroundBy(theDefendersRealm, {
            isItTheRealmsHome: () => homeFounderOf(G, prov.id) === def.player,
          })
        : 0;
    if (_dOwnP > 0) {
      defBonus *= 1 + _dOwnP;
      narrate(narrative, {
        kind: "the defender's realm holds its own ground the harder",
        defName: defSide,
        ownGroundDefencePct: dispFloor(_dOwnP * 100),
      });
    }
  } // defOwn discoveries
  // The commanders' items at the defenders' fortifications: the items' registry's "strength: the defenders'
  // fortifications" (plan P1-19n: the defender's banner at his home, then the attacker's siege mastery), each side's
  // items asked only when an effect would act for it.
  {
    const _fort = theDefendersFortificationsAfterTheCommandersItems(
      { theDefendersFightAtTheirHome: isHome && prov.owner === def.player },
      { theDefendersItems: () => activeItems(def), theAttackersItems: () => activeItems(atk) },
      defBonus,
    );
    defBonus = _fort.theBonus;
    for (const _line of _fort.theLines) {
      if (_line === "the defender's banner rallies the home defence") {
        const theItem = theItemThatLiftsTheHomeDefence(activeItems(def));
        narrate(narrative, {
          kind: "the defender's banner of the realm rallies the home defence",
          defName: defSide,
          itemName: theItem.itemName,
          thePercentAdded: theItem.thePercentAdded,
        });
      } else
        narrate(narrative, {
          kind: "the attacker's siege mastery halves the defenders' fortifications",
          atkName: atkSide,
        });
    }
  }
  if (isHome) narrate(narrative, { kind: 'the defenders fight on home ground' });
  // (2026-09-23d: "📊 X leads the defense: Tactical N" retired — the deployment line and the ladder both name it.)

  // Fanaticism: each side's chance of zeal its realm's alignment gives (the alignment abilities' registry, P1-19au1)
  // (The Wyverns' Dread, −15% to the other side's fanaticism, was retired with the unit abilities,
  // 2026-10-11: Terror From Above now bears on the enemy's strongest front unit, in battleFaceSide.)
  // (its discoveries' share too, but for an Undead realm's: R-213)
  const _atkFanPct = theChanceOfZealOfASide(
    theAttackersRealm?.alignment,
    whatARealmsDiscoveriesAddToASidesFanaticism(theAttackersRealm, {
      theSide: 'atk',
      theGround: prov.terrain,
      theForce: atkArmies,
    }),
  ); // fanatic discoveries
  const _defFanPct = theChanceOfZealOfASide(
    theDefendersRealm?.alignment,
    whatARealmsDiscoveriesAddToASidesFanaticism(theDefendersRealm, {
      theSide: 'def',
      theGround: prov.terrain,
      theForce: defArmies,
    }),
  );
  // Both sides roll, the attacker first, always (even at 0, and when a fervour wins).
  const atkFanatic = kcRng() < _atkFanPct;
  const defFanatic = kcRng() < _defFanPct;
  // The dead fear nothing (B-09g, R-325): each side's skeletal companies, led by its king or hero, fight at the factor
  // its realm's alignment gives, each in its row (the command stage's builders); the line names how many. (An Evil host
  // with Monsters fights with Savage Fury, a whole-force factor since B-09f: below.)
  // (Wild Ferocity, the Druidic ×1.25 with any Creature, retired 2026-10-13.)
  // (lifted by each blighted province the side's realm holds: B-09h item 6)
  const theDeadWhoFearNothing = (
    theAlignment: string | null | undefined,
    theRealm: number | null | undefined,
    theForce: readonly { readonly _isSkeletal?: boolean | undefined }[],
  ) => {
    const theFactor = theFactorARealmsAlignmentStrengthensACompanyItsCommanderLeadsBy(theAlignment, {
      isItSkeletal: true,
      theBlightedProvincesItsRealmHolds: theBlightedProvincesARealmHoldsInTheWorld(G.world, theRealm),
    });
    const theSkeletalCompanies = theForce.filter((a) => a._isSkeletal).length;
    return theFactor === null || theSkeletalCompanies === 0 ? null : { theFactor, theSkeletalCompanies };
  };
  const atkDead = theDeadWhoFearNothing(theAttackersRealm?.alignment, atk.player, atkArmies);
  const defDead = theDeadWhoFearNothing(theDefendersRealm?.alignment, def.player, defArmies);
  // EVIL — Savage Fury (B-09f, R-313): each side's host whose realm's alignment holds it, with a Monster in its force,
  // at its row's factor attacking or defending, among its whole-force factors (R-258; the registry's runner); and
  // Dominion of the Pits (B-09f), in Monster country no realm holds when attacking, its own when defending; Home of the
  // Wild (B-09i, R-352), in a forest or jungle province
  const theProvinceAsASideHoldsIt = (theRealm: number | null | undefined) => ({
    terrain: prov.terrain,
    race: prov.race,
    armyTypes: prov.armyTypes,
    isItHeldByNoRealm: prov.owner == null,
    isItHeldByTheSidesRealm: prov.owner != null && prov.owner === theRealm,
    // Ground of the Old Gods (B-09j, R-374): whether the province holds a ritual site
    doesItHoldARitualSite: prov.features.some((f) => !!f.ritualSite),
  });
  const atkWholeForce = theStrengthsARealmsAlignmentGivesASidesWholeForce(theAttackersRealm?.alignment, {
    isItAttacking: true,
    theForce: atkArmies,
    theProvince: theProvinceAsASideHoldsIt(atk.player),
    // Favour of the Old Gods (B-09j, R-372): each side's realm's, from the world's provinces and the sites it found
    theFavourOfTheSidesRealm: theFavourOfTheOldGods(G.world.provinces, atk.player, (f) =>
      featDiscovered(f, atk.player),
    ),
  });
  const defWholeForce = theStrengthsARealmsAlignmentGivesASidesWholeForce(theDefendersRealm?.alignment, {
    isItAttacking: false,
    theForce: defArmies,
    theProvince: theProvinceAsASideHoldsIt(def.player),
    theFavourOfTheSidesRealm: theFavourOfTheOldGods(G.world.provinces, def.player, (f) =>
      featDiscovered(f, def.player),
    ),
  });
  const atkFanMult = theFactorZealLiftsASideBy(atkFanatic);
  const defFanMult = theFactorZealLiftsASideBy(defFanatic);
  for (const [theStrengths, sideName] of [
    [atkWholeForce, atkSide],
    [defWholeForce, defSide],
  ] as const)
    for (const s of theStrengths)
      narrate(narrative, {
        kind: THE_LINE_OF_A_SIDES_WHOLE_FORCE_FACTOR[s.theAbility],
        sideName,
        theFactor: s.theFactor,
      });
  for (const [theDead, sideName] of [
    [atkDead, atkSide],
    [defDead, defSide],
  ] as const)
    if (theDead)
      narrate(narrative, {
        kind: "a side's dead fear nothing",
        sideName,
        theSkeletalCompanies: theDead.theSkeletalCompanies,
        theFactor: theDead.theFactor,
      });
  if (atkFanatic) narrate(narrative, { kind: "the attacker's forces fight with fanatical zeal", atkName: atkSide });
  if (defFanatic) narrate(narrative, { kind: "the defender's forces fight with fanatical zeal", defName: defSide });

  // Terrain sets the front-line width — how many units fight in the front row (the rest form a
  // reduced-effect reserve). This is the ONE source of truth for the front width, used by BOTH
  // the narrative here and the front-line strength computation below, so they can never disagree.
  // mechanic used a fixed 3 — the "battlefront one wide vs three wide" inconsistency Toby saw.)
  const pvpFront = rollBattleWidth(prov.terrain); // 2026-10-11: rolled once per battle, shared by both sides; the scout may take one wider or narrower (battleDeploy); the report names it with the grid

  // Compute strengths — mirrors combatVsNPC with full bonuses
  const MISSILE_A = new Set(KC_UNIT_CLASS.missile);
  const atkArch = atkCmdrSlain ? 0 : effStat(turnContext, atk, 'archery');
  const atkArchBonus = 1 + atkArch * ARCHERY_MISSILE_PCT; // +5%/level (2026-09-23b) · sd07 Fire Arrows now via armStr (unitStr missile)
  const defArch = defCmdrSlain ? 0 : effStat(turnContext, def, 'archery');
  const defArchBonus = 1 + defArch * ARCHERY_MISSILE_PCT;
  const atkNav = atkCmdrSlain ? 0 : effStat(turnContext, atk, 'naval'); // (a Curse withers it in H3, R-162)
  const atkNavBonus =
    1 + atkNav * KC_A_COMMANDERS_TACTICAL_AND_NAVAL_IN_A_BATTLE.theRiseEachLevelOfNavalGivesHisFleetsAndSeaBeasts;
  const defNav = defCmdrSlain ? 0 : effStat(turnContext, def, 'naval');
  const defNavBonus =
    1 + defNav * KC_A_COMMANDERS_TACTICAL_AND_NAVAL_IN_A_BATTLE.theRiseEachLevelOfNavalGivesHisFleetsAndSeaBeasts;
  const atkAlign2 = theAlignmentARealmReadsAs(theAttackersRealm?.alignment);
  const defAlign2 = theAlignmentARealmReadsAs(theDefendersRealm?.alignment);

  const pvpTerrain = prov.terrain;
  const pvpIsLand = pvpTerrain !== 'sea';
  const _pvpCoastal = provIsCoastal(G, prov); // Sea Giants' Tidal Might
  return {
    G,
    theHeaders,
    theAttackerAsTheGuardsReadHim,
    theDefenderAsTheGuardsReadHim,
    theProvinceAsTheGuardsReadIt,
    _fieldIds,
    narrative,
    _atkLA,
    _atkNight,
    atkArmies,
    defArmies,
    theAttackersRealm,
    theDefendersRealm,
    theBattlesState,
    _tallyLost,
    atkTact,
    defTact,
    isPvPSea,
    atkTactBonus,
    defTactBonus,
    atkMorale,
    defMorale,
    atkCmdrSlain,
    defCmdrSlain,
    atkName,
    defName,
    atkSide,
    defSide,
    atkHomeBonusP,
    defBonus,
    atkWholeForce,
    defWholeForce,
    atkFanMult,
    defFanMult,
    pvpFront,
    theLastRites,
    MISSILE_A,
    atkArch,
    atkArchBonus,
    defArch,
    defArchBonus,
    atkNav,
    atkNavBonus,
    defNav,
    defNavBonus,
    atkAlign2,
    defAlign2,
    pvpTerrain,
    pvpIsLand,
    _pvpCoastal,
  };
}
