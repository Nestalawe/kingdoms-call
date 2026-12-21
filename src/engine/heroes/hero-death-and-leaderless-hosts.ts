import {
  doesAHeroOfThisAlignmentTakeTheSoulsHeSlays,
  doesDivineGraceReachAHeroSlainThere,
  isTheSoulOfTheFallenTaken,
} from '../rules-on-plain-values/the-soul-is-taken-a-divine-hero-an-undead-hero-slays-is-bound-until-the-undead-king-falls.ts';
import { isBlighted } from '../world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts';
import { doesAKingOfThisAlignmentRiseByLichdom } from '../rules-on-plain-values/lichdom-an-undead-king-who-falls-rises-at-the-nearest-barrow-his-realm-holds.ts';
import { theVowWhoseBondForbidsAHeroToLeadCompanies } from '../rules-on-plain-values/the-vow-a-hero-holds-and-the-vows-still-free-among-his-realms-heroes.ts';
import {
  KC_A_PRE_BATTLE_DUELS_FIGURES,
  KC_THE_SHARE_OF_HIS_TITLE_MERIT_A_FALLEN_HERO_KEEPS,
  KC_UNIT_CLASS,
} from '../../content/kingdoms-call-data.ts';
import { kcRng } from '../rng.ts';
import { monarchRestProvId } from '../grand-design.ts';
import { _escapesTheEnd, _garrethEscapeLine } from '../names.ts';
import { recordHeroGrave } from '../graves.ts';
import { noteTheRealmWhoseHeroSlewHim, theRealmAHeroIsHisOwn } from './charms-and-neutrals.ts';
import { ownedConsecratedProvs } from './fame-and-consecration.ts';
import { settleTheItemsAHeroGained } from '../items/equipment.ts';
import { _KC_LOOT_GAINED, applyItemMaxHp, transferableItems } from '../personal-combat/helpers.ts';
import { d100 } from '../dice-and-army-names.ts';
import { theUnitsAsTheLineNamesThem } from '../battle/the-facts-a-battles-lines-record.ts';
import { theNamesAsTheLineTellsThem } from '../personal-combat/the-facts-a-personal-combats-lines-record.ts';
import { getNeighborsP } from '../world/map-helpers.ts';
import { theItemAHeroLosesToHisFoe } from '../rules-on-plain-values/the-items-a-send-item-hands-over-and-the-companies-a-hand-over-or-a-pick-up-moves.ts';
import { TM } from '../titles/perks.ts';
import { theChanceARealmsDiscoveriesDragAHeroFromTheField } from '../rules/the-registry-of-discovery-effects.ts';
import { newMercId } from '../turn/mercenary-ids-and-battle-records.ts';
import { setProvinceOwner, theCompanionsOfAHeroAsTheTurnStands } from '../realms/relations-and-captures.ts';
import { effStat, isVanished } from './effective-skills-and-hidden-heroes.ts';
import { isOpenSea } from '../units/sea-lift-stranding-and-retreats.ts';
import { flushDeferredSkillLogsFor } from './experience-skill-rises-and-earned-hp.ts';
import {
  emit,
  recordForTheStatistics,
  THE_HERO_WHOSE_ORDER_IS_RESOLVING,
  THE_PHASE_THE_LINE_IS_WRITTEN_IN,
  seenThereInItsProvinceElseByTheWorld,
} from '../turn/events-and-their-audiences.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import type {
  AHeroIsSlainOutsideABattle,
  TheFactOfAHerosDeathsLine,
  TheOneWhoSlewAHero,
} from './the-facts-a-heros-death-lines-record.ts';
import type { EventButItsWords } from '../turn/events-and-their-audiences.ts';
import {
  howARealmsAlignmentCarriesAHeroStruckDownOffTheField,
  theReturnARealmsAlignmentGivesItsFallen,
} from '../rules/the-registry-of-alignment-abilities.ts';
import {
  doesAHeroTakeHisFoeCaptive,
  takeAHeroCaptive,
  whereACaptureIsTold,
} from './ransom-a-hero-taken-captive-and-his-host-sent-home.ts';
import type { ArmyInABattle } from '../army-tables.ts';
import type { Character, Grave, Item } from '../../schemas/saved-game-state.ts';
import type { TurnContext } from '../turn/context.ts';
import { layTerrorWhereAnEvilRealmsHeroSlaysAHero } from '../battle/evil-terror.ts';

/** A fallen hero as his host is dispersed: his name, whose he was, where he fell and the ground he came from, who slew
 *  him (handleHeroDeath stamps it; the dispersal clears it), and his host (a gap read as none). */
interface AFallenHeroAsHisHostIsDispersed {
  /** (read by nothing here: a spared coward's stand-in carries it) */
  readonly id?: number | undefined;
  readonly name: string;
  readonly player: number | null;
  readonly location: Character['location'];
  readonly _attackedFrom?: number | undefined;
  armies?: readonly ArmyInABattle[] | null | undefined;
  _slainBy?: TheOneWhoSlewAHero | undefined;
}
/** A spared coward as his host is left behind: a hero of the world, his column perhaps holding a gap or missing. */
type ASparedCowardAsHisHostIsLeft = Omit<Character, 'armies'> & {
  armies?: (ArmyInABattle | null | undefined)[] | null | undefined;
};
/** A hero as his death is resolved: a hero of the world (or a battle's copy of one), and who slew him (`_slainBy`). */
type AHeroAsHisDeathIsResolved = Character & { _slainBy?: TheOneWhoSlewAHero | undefined };
/** A line of a hero's death handed back to its caller, to be told in its place (reportHeroFall; the duel before a
 *  battle): its type, its fact, its place, and the realm it is told to alone (the surgeons too late). */
interface ALineOfAHerosDeathHandedBack {
  readonly type: string;
  readonly fact: TheFactOfAHerosDeathsLine;
  readonly place?: EventButItsWords | undefined;
  readonly priv?: number | null | undefined;
}
/** A line of a hero's death that reportHeroFall tells in its place, after its own. */
interface ALineOfAHerosDeathToldInItsPlace extends ALineOfAHerosDeathHandedBack {
  readonly place: EventButItsWords;
}
/** What a caller of handleHeroDeath asks and is told: keep the host on the field (a duel before a battle), save no one
 *  (no Battlefield Surgery), who slew him (a lair's guardian), how he died for the statistics, the lines handed back
 *  instead of told, and what became of him ('vanished', 'escaped', 'surgery' or 'died'). */
interface TheWayAHerosDeathIsResolved {
  readonly keepArmies?: boolean | undefined;
  readonly noSave?: boolean | undefined;
  /** He was struck down in a fight with another hero (a battle's duel, an Encounter, a Challenge, a pursuit, the
   *  Defend ambush, a caught thief's brawl, a Charm's fight: R-269), as the caller says; Fellowship of the Table reads it. */
  readonly aFightBetweenTwoHeroes?: boolean | undefined;
  readonly slainBy?: TheOneWhoSlewAHero | null | undefined;
  readonly cause?: string | undefined;
  readonly lines?: ALineOfAHerosDeathHandedBack[] | undefined;
  outcome?: string | undefined;
}
/** A fallen monarch's grave as his death writes it: a grave, its place the province his body rests in (the dynasty's
 *  rest, a province's id as the map's list numbers it). */
type AMonarchsGraveAsItIsWritten = Omit<Grave, 'location'> & { location: number };
/** A hero's merit towards the titles, read and cut by any title's name (the same object). */
function theMeritByAnyName(merit: NonNullable<Character['tm']>): Partial<Record<string, number>> {
  return merit;
}

// ── HERO DEATH AND LEADERLESS HOSTS (plan P1-08f: lifted out of resolveTurn) ────
// What becomes of a dead commander's armies (disperseDeadCharArmies) and of the host a spared coward leaves behind
// (abandonHostOnFlight), the one way a personal-combat death outside a battle is reported (reportHeroFall), and a
// hero's death (handleHeroDeath). All four take the turn's context first (src/engine/turn/context.ts).
// ── Dispersal of a dead character's armies ── Extracted from handleHeroDeath so battle code can
// defer it: a commander slain in a PRE-BATTLE DUEL keeps their army on the field (a junior
// officer takes over) and the survivors are dispersed only AFTER the battle resolves.
/** Whether a company is a beast the Wild Hunt bound (its mark: the last turn it serves), and no summoned one. */
function isABeastOfTheWildHunt(a: Pick<ArmyInABattle, '_temporary' | '_wildHuntUntilTurn'>): boolean {
  return !a._temporary && a._wildHuntUntilTurn != null;
}
export function disperseDeadCharArmies(
  turnContext: TurnContext,
  deadChar: AFallenHeroAsHisHostIsDispersed | null | undefined,
): void {
  const { G } = turnContext;
  if (!deadChar) return;
  const prov = G.world.provinces[deadChar.location];
  // a summoned elemental / phantom / awakened grove is magic BOUND TO THE SUMMONER. When the
  // summoner dies it dissolves at once — it must NOT be handed off to a garrison, a neighbour, or
  // the mercenary pool (where the end-of-turn expiry sweep, which only scans living characters'
  // armies, would never find it and it would linger forever).
  const tempArmies = (deadChar.armies ?? []).filter((a) => a._temporary);
  if (tempArmies.length > 0) {
    emit(turnContext, {
      type: 'explore',
      fact: {
        kind: "the binding of a fallen hero's summoned units fails",
        heroName: deadChar.name,
        units: theUnitsAsTheLineNamesThem(tempArmies),
      },
      ...seenThereInItsProvinceElseByTheWorld(
        { actor: deadChar.player, realms: deadChar.player != null ? [deadChar.player] : [] },
        'there',
        prov?.id,
      ),
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
  }
  // The fix (R-254's reading): the Wild Hunt's beasts are bound to the hero who bound them too. When he dies they return
  // to the wild at once: neither garrisoned, nor fallen back with the host, nor made mercenaries.
  const theHuntsBeasts = (deadChar.armies ?? []).filter(isABeastOfTheWildHunt);
  if (theHuntsBeasts.length > 0) {
    emit(turnContext, {
      type: 'explore',
      fact: {
        kind: "the Wild Hunt's beasts of a hero who fell or fled return to the wild",
        heroName: deadChar.name,
        heFled: false,
        beasts: theUnitsAsTheLineNamesThem(theHuntsBeasts),
      },
      ...seenThereInItsProvinceElseByTheWorld(
        { actor: deadChar.player, realms: deadChar.player != null ? [deadChar.player] : [] },
        'there',
        prov?.id,
      ),
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
  }
  const deadArmies = (deadChar.armies ?? []).filter(
    (a) => !a._isSkeletal && !a._temporary && !isABeastOfTheWildHunt(a),
  );
  // Who slew the commander (handleHeroDeath stamps it; 2026-10-12, Toby): the host's line says so.
  const _by = deadChar._slainBy ?? null;
  // Skeletal armies crumble with no necromancer to hold them, and leave no grave (R-326): they are dropped here
  if (deadArmies.length > 0 && prov) {
    const scatterAsMercs = () => {
      if (!asItsGuardReadsIt(G.mercenaries)) G.mercenaries = [];
      const SEA_SET = new Set(KC_UNIT_CLASS.sea);
      deadArmies.forEach((army) => {
        G.mercenaries.push({
          type: army.type,
          quality: army.quality,
          race: army.race || 'Unknown',
          unitName: army.unitName,
          location: deadChar.location,
          isSea: SEA_SET.has(army.type),
          id: newMercId(turnContext),
        });
      });
      emit(turnContext, {
        type: 'system',
        fact: {
          kind: "a fallen hero's armies scatter as mercenaries",
          heroName: deadChar.name,
          slainBy: _by,
          provinceName: prov.name,
        },
        audience: { actor: deadChar.player, realms: deadChar.player != null ? [deadChar.player] : [] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      });
    };
    if (deadChar.player === null) {
      // A NEUTRAL character's leaderless troops always turn mercenary.
      scatterAsMercs();
    } else if (prov.owner === deadChar.player) {
      // Friendly province — armies garrison
      prov.garrisonArmies = (asItsGuardReadsIt(prov.garrisonArmies) ?? []).concat(deadArmies);
      emit(turnContext, {
        type: 'system',
        fact: {
          kind: "a fallen hero's armies garrison his realm's province",
          heroName: deadChar.name,
          provinceName: prov.name,
          slainBy: _by,
        },
        audience: { actor: deadChar.player, realms: [deadChar.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: prov.id,
      });
    } else if (isOpenSea(prov) && prov.owner == null && !(asItsGuardReadsIt(prov.neutralDefenders) ?? []).length) {
      // 2026-09-23c (Toby): a commander who falls at SEA leaves his host garrisoning the sea province
      // itself. Own waters are the branch above; unowned, undefended water is claimed for the realm.
      // (Another realm's or defended waters keep the old rule below.)
      setProvinceOwner(turnContext, prov, deadChar.player, null, turnContext._currentPhase);
      const _pl = G.players[deadChar.player];
      if (_pl) {
        _pl.provinces = asItsGuardReadsIt(_pl.provinces) ?? [];
        if (!_pl.provinces.includes(prov.id)) _pl.provinces.push(prov.id);
      }
      prov.garrisonArmies = (asItsGuardReadsIt(prov.garrisonArmies) ?? []).concat(deadArmies);
      emit(turnContext, {
        type: 'system',
        fact: {
          kind: "a fallen hero's armies hold the open sea and claim it for his realm",
          heroName: deadChar.name,
          provinceName: prov.name,
          slainBy: _by,
          realmName: _pl ? _pl.name : null,
        },
        audience: { actor: deadChar.player, realms: [deadChar.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: prov.id,
      });
    } else {
      // Enemy/neutral province — armies flee to adjacent friendly province or become mercenaries
      const neighbors = getNeighborsP(prov, G.world.cols, G.world.rows, G.world.provinces).filter(
        (n) => n.terrain !== 'sea',
      ); // (prov is sure here: the branch above tests it)
      // Prefer the ground they actually came from — that is "the province they retreated to".
      const _cameFrom = deadChar._attackedFrom === undefined ? undefined : G.world.provinces[deadChar._attackedFrom];
      const safeProv =
        (_cameFrom?.owner === deadChar.player &&
        _cameFrom.terrain !== 'sea' &&
        neighbors.some((n) => n.id === _cameFrom.id)
          ? _cameFrom
          : null) ??
        neighbors.find((n) => n.owner === deadChar.player) ??
        null;
      if (safeProv) {
        safeProv.garrisonArmies = (asItsGuardReadsIt(safeProv.garrisonArmies) ?? []).concat(deadArmies);
        emit(turnContext, {
          type: 'system',
          fact: {
            kind: "a fallen hero's leaderless armies retreat to his realm's ground",
            heroName: deadChar.name,
            provinceName: safeProv.name,
            slainBy: _by,
          },
          audience: { actor: deadChar.player, realms: [deadChar.player] },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
          province: safeProv.id,
        });
      } else {
        scatterAsMercs();
      }
    }
  }
  deadChar.armies = [];
  delete deadChar._slainBy;
}

// ── A SPARED COWARD LEAVES HIS HOST BEHIND (2026-09-26, Toby item 7) ────
// A commander who throws down his sword and begs for his life does not then march his army home
// in good order. Everything he was leading STAYS on the ground he fled from, in this order of
// preference:
//   1. another commander of his own realm still standing there takes up the colours (the host
//      keeps fighting, under a leader who did not run);
//   2. failing that, if the realm holds the province, they take their place in its garrison;
//   3. failing that — leaderless on ground the realm does not hold — exactly the fate a fallen
//      commander's host meets: fall back to adjacent friendly land, else scatter as mercenaries.
// Summoned/bound creatures are the caster's own magic and leave with him (they expire on their
// own schedule; handing them to a garrison would strand them there for ever — the same trap
// disperseDeadCharArmies guards against).
// Returns how many units were left behind.
export function abandonHostOnFlight(
  turnContext: TurnContext,
  c: ASparedCowardAsHisHostIsLeft | null | undefined,
): number {
  const { G } = turnContext;
  if (!c) return 0;
  const prov = G.world.provinces[c.location];
  const all = (asItsGuardReadsIt(c.armies) ?? []).filter((a): a is ArmyInABattle => Boolean(a));
  if (!prov || all.length === 0) return 0;
  // The Wild Hunt's beasts neither leave with him nor stay with the host: they return to the wild at once, as
  // a fallen hero's do (disperseDeadCharArmies), and are no part of the count left behind.
  const bound = all.filter((a) => a._temporary),
    theHuntsBeasts = all.filter(isABeastOfTheWildHunt),
    left = all.filter((a) => !a._temporary && !isABeastOfTheWildHunt(a));
  c.armies = bound;
  const _who = c.name.replace(' (wandering)', '');
  if (theHuntsBeasts.length > 0)
    emit(turnContext, {
      type: 'system',
      fact: {
        kind: "the Wild Hunt's beasts of a hero who fell or fled return to the wild",
        heroName: _who,
        heFled: true,
        beasts: theUnitsAsTheLineNamesThem(theHuntsBeasts),
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
    });
  if (left.length === 0) return 0;
  const theComradesBySkill = (asItsGuardReadsIt(G.characters) ?? [])
    .filter(
      (o: Character | null | undefined) =>
        o &&
        o.alive &&
        o.id !== c.id &&
        o.player != null &&
        o.player === c.player &&
        o.location === prov.id &&
        o._mercyFledTurn !== G.turn,
    )
    .sort((a, b) => (effStat(turnContext, b, 'tactical') || 0) - (effStat(turnContext, a, 'tactical') || 0));
  // B-09b: a comrade whose vow's bond forbids him companies (the Vow of Mercy) doesn't take the host up; when he would
  // have (the first by skill), a line says so
  const heir = theComradesBySkill.find((o) => theVowWhoseBondForbidsAHeroToLeadCompanies(o) === null);
  const theFirst = theComradesBySkill[0];
  const theVowOfTheFirst = theFirst ? theVowWhoseBondForbidsAHeroToLeadCompanies(theFirst) : null;
  if (theFirst && theVowOfTheFirst !== null)
    emit(turnContext, {
      type: 'system',
      fact: {
        kind: "a comrade whose vow forbids him companies does not take up a spared coward's host",
        heroName: _who,
        provinceName: prov.name,
        comradeName: theFirst.name,
        vow: theVowOfTheFirst,
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: theFirst.id,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
    });
  if (heir) {
    heir.armies = (asItsGuardReadsIt(heir.armies) ?? []).concat(left);
    emit(turnContext, {
      type: 'system',
      fact: {
        kind: "a spared coward's host falls in under another commander",
        heroName: _who,
        unitCount: left.length,
        provinceName: prov.name,
        heirName: heir.name,
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: heir.id,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
    });
    return left.length;
  }
  if (prov.owner === c.player) {
    prov.garrisonArmies = (asItsGuardReadsIt(prov.garrisonArmies) ?? []).concat(left);
    emit(turnContext, {
      type: 'system',
      fact: {
        kind: "a spared coward's host takes its place in the province's garrison",
        heroName: _who,
        unitCount: left.length,
        provinceName: prov.name,
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
    });
    return left.length;
  }
  emit(turnContext, {
    type: 'system',
    fact: {
      kind: 'a spared coward slips away and leaves his host leaderless',
      heroName: _who,
      unitCount: left.length,
      provinceName: prov.name,
    },
    audience: { actor: c.player, realms: [c.player] },
    hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
    phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    province: prov.id,
  });
  disperseDeadCharArmies(turnContext, {
    id: c.id,
    name: _who,
    player: c.player,
    location: c.location,
    armies: left,
    _attackedFrom: c._attackedFrom,
  });
  return left.length;
}

// 2026-10-13 (Toby, item 19): the one way a personal-combat death outside a battle is reported.
// It resolves the death FIRST, then writes the line: "slain" only when the hero really died; "at
// death's door, but not slain" when Battlefield Surgery saves them, with the surgery line
// straight after it; nothing of its own when they vanished or escaped (those write their own
// line). Fellowship of the Table's carrying off (B-09c1) is told as the surgeons' save is. Returns what handleHeroDeath
// returns (false = they live). The caller hands the line's fact ("a hero is slain
// outside a battle", the way he fell a value: P1-12d11) and its place (audience, hero, province), as notifyTarget does.
export function reportHeroFall(
  turnContext: TurnContext,
  dead: AHeroAsHisDeathIsResolved,
  killer: Parameters<typeof handleHeroDeath>[2],
  slain: AHeroIsSlainOutsideABattle,
  place: EventButItsWords,
  hopts?: Pick<TheWayAHerosDeathIsResolved, 'slainBy' | 'aFightBetweenTwoHeroes'>,
): boolean | undefined {
  const o: Omit<TheWayAHerosDeathIsResolved, 'lines'> & { lines: ALineOfAHerosDeathToldInItsPlace[] } = {
    ...hopts,
    lines: [],
  };
  const res = handleHeroDeath(turnContext, dead, killer, o);
  if (o.outcome === 'surgery' || o.outcome === 'carried off')
    emit(turnContext, {
      type: 'combat',
      fact: { kind: "a hero is struck down at death's door but not slain", heroName: dead.name },
      ...place,
    });
  else if (o.outcome === 'died' || o.outcome == null) emit(turnContext, { type: 'combat', fact: slain, ...place });
  o.lines.forEach((l) => {
    emit(turnContext, { type: l.type, fact: l.fact, ...l.place });
  });
  return res;
}
export function handleHeroDeath(
  turnContext: TurnContext,
  deadChar: AHeroAsHisDeathIsResolved | null | undefined,
  killerChar: AHeroAsHisDeathIsResolved | null | undefined,
  opts?: TheWayAHerosDeathIsResolved | null,
): boolean | undefined {
  const { G } = turnContext;
  if (!deadChar) return;
  // DOPPELGANGER GUARD. Battles are fought on shallow COPIES ({...char}); if any caller hands a
  // copy in here, the grave/items/flags were written on the copy while the REAL record in
  // G.characters stayed alive — one name dead in the graveyard and alive in the realm. Always
  // resolve to the real record, then mirror the outcome back onto the copy that was passed.
  {
    const _realRec =
      asItsGuardReadsIt(deadChar.id) != null
        ? (asItsGuardReadsIt(G.characters) ?? []).find((r: Character | null | undefined) => r?.id === deadChar.id)
        : null;
    if (_realRec && _realRec !== deadChar) {
      const _copy = deadChar;
      if (asItsGuardReadsIt(_copy.hp) != null) _realRec.hp = _copy.hp;
      const _res = handleHeroDeath(turnContext, _realRec, killerChar, opts);
      _copy.alive = _realRec.alive;
      _copy.killedThisTurn = _realRec.killedThisTurn;
      _copy.items = _realRec.items;
      _copy.hp = _realRec.hp;
      if (_realRec._leaderlessHost) _copy._leaderlessHost = true;
      return _res;
    }
  }
  // SECRET Easter egg: the unkillable wanderer never actually dies — no graveyard, no lost items,
  // no crown succession. Safety net for any death path not intercepted at its call site. THIEF L9
  // Vanish: no killing blow lands on a man who is not there. Catches every death path — battle,
  // duel, assassination, execution — for the rest of the turn he vanished.
  if (isVanished(turnContext, deadChar)) {
    if (opts) opts.outcome = 'vanished';
    const theHp = asItsGuardReadsIt(deadChar.hp);
    if (theHp != null && theHp <= 0)
      deadChar.hp = Math.max(
        1,
        deadChar.maxHp
          ? Math.round(
              deadChar.maxHp /
                KC_A_PRE_BATTLE_DUELS_FIGURES.theNumberHisMostHpIsDividedByForAHeroWhoEscapesTheKillingBlow,
            )
          : 1,
      );
    deadChar.alive = true;
    deadChar.killedThisTurn = false;
    emit(turnContext, {
      type: 'combat',
      fact: { kind: 'the blow meant for a vanished hero passes through shadow', heroName: deadChar.name },
      ...seenThereInItsProvinceElseByTheWorld(
        { actor: killerChar?.player ?? null, realms: deadChar.player != null ? [deadChar.player] : [] },
        'battle',
        asItsGuardReadsIt(deadChar.location) ?? undefined,
      ),
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
    return false;
  }
  if (_escapesTheEnd(deadChar)) {
    if (opts) opts.outcome = 'escaped';
    const theHp = asItsGuardReadsIt(deadChar.hp);
    if (theHp != null && theHp <= 0)
      deadChar.hp = Math.max(
        1,
        deadChar.maxHp
          ? Math.round(
              deadChar.maxHp /
                KC_A_PRE_BATTLE_DUELS_FIGURES.theNumberHisMostHpIsDividedByForAHeroWhoEscapesTheKillingBlow,
            )
          : 1,
      );
    deadChar.alive = true;
    deadChar.killedThisTurn = false;
    emit(turnContext, {
      type: 'combat',
      fact: _garrethEscapeLine(deadChar),
      ...seenThereInItsProvinceElseByTheWorld(
        { actor: killerChar?.player ?? null, realms: [] },
        'battle',
        asItsGuardReadsIt(deadChar.location) ?? undefined,
      ),
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
    return false;
  }
  opts = opts ?? {};
  // BATTLEFIELD SURGERY (sd36) — previously defined but never wired. A character of a realm
  // holding it (kings included) has a 20% chance to survive any killing blow with 1 HP. Resolved
  // HERE, on the one real character record, so no copy can be left "dead" while
  // the real one lives: every caller that mirrors a death onto a battle copy checks the return
  // value (false = survived). Never fires for a corpse already dead this turn (no double saves).
  // 2026-10-13 (Toby, item 19): a caller that writes its own "slain" line passes `opts.lines` (an
  // array): the surgery lines are handed back there, as {type,text,place,priv}, instead of being
  // logged at once, so the caller can say "at death's door, but not slain" instead of "slain" and
  // put the surgery line straight after it (reportHeroFall; preBattleDuel's battle narrative).
  // `opts.outcome` tells the caller what happened: 'vanished', 'escaped', 'surgery', 'carried off' (Fellowship of the
  // Table, below) or 'died'.
  const _surgLog = (
    fact: Extract<
      TheFactOfAHerosDeathsLine,
      {
        kind:
          | 'Battlefield Surgery saves a fallen hero'
          | 'the surgeons reach a fallen hero too late'
          | "a hero's companions carry him off the field";
      }
    >,
    place: EventButItsWords,
    priv?: number | null,
  ) => {
    if (Array.isArray(opts.lines)) opts.lines.push({ type: 'combat', fact, place, priv });
    else emit(turnContext, { type: 'combat', fact, ...place });
  };
  // FELLOWSHIP OF THE TABLE (B-09c1, R-269): a hero struck down in a fight with another hero, a companion beside him
  // (R-268), is carried off the field by his realm's alignment ("fate: a realm's alignment carries a hero struck down
  // off the field", the alignment abilities' registry), losing magic items to the hero who struck him down. Asked here,
  // and taken after Battlefield Surgery's roll: if the surgeons save him he loses nothing, and if they fail his
  // companions carry him off, the surgeons' "too late" then untold.
  const _carriedOff =
    !opts.noSave && deadChar.player != null && asItsGuardReadsIt(deadChar.alive) !== false
      ? howARealmsAlignmentCarriesAHeroStruckDownOffTheField(G.players[deadChar.player]?.alignment, {
          inAFightWithAnotherHero: opts.aFightBetweenTwoHeroes === true,
          theCompanionsBesideHim: theCompanionsOfAHeroAsTheTurnStands(turnContext, deadChar).length,
        })
      : null;
  // (the discoveries' registry's since plan P1-19ab: "fate: a realm's discoveries drag a hero from the field", its
  // chance, or nothing if his realm holds none)
  const _bsChance =
    !opts.noSave && deadChar.player != null && asItsGuardReadsIt(deadChar.alive) !== false
      ? theChanceARealmsDiscoveriesDragAHeroFromTheField(G.players[deadChar.player])
      : null;
  if (_bsChance !== null) {
    const _sRoll = d100();
    const _bsPct = Math.round(_bsChance * 100);
    if (_sRoll <= _bsPct) {
      deadChar.hp = 1;
      deadChar.alive = true;
      deadChar.killedThisTurn = false;
      opts.outcome = 'surgery';
      _surgLog(
        {
          kind: 'Battlefield Surgery saves a fallen hero',
          heroName: deadChar.name,
          isKing: Boolean(asItsGuardReadsIt(deadChar.isKing)),
          chance: _bsPct,
          roll: _sRoll,
        },
        {
          ...seenThereInItsProvinceElseByTheWorld(
            {
              actor: deadChar.player,
              realms: [deadChar.player, killerChar?.player ?? null].filter((x) => x != null),
            },
            'battle',
            asItsGuardReadsIt(deadChar.location) ?? undefined,
          ),
          hero: deadChar.id,
          heroes: [deadChar.id, killerChar?.id ?? null].filter((x) => x != null),
          phase: turnContext._logCtx.phase ?? turnContext._currentPhase ?? THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        },
      );
      return false;
    } else if (!_carriedOff) {
      _surgLog(
        { kind: 'the surgeons reach a fallen hero too late', heroName: deadChar.name, chance: _bsPct, roll: _sRoll },
        {
          audience: { actor: deadChar.player, realms: [deadChar.player] },
          hero: deadChar.id,
          heroes: [deadChar.id, killerChar?.id ?? null].filter((x) => x != null),
          phase: turnContext._logCtx.phase ?? turnContext._currentPhase ?? THE_PHASE_THE_LINE_IS_WRITTEN_IN,
          province: asItsGuardReadsIt(deadChar.location) ?? undefined,
        },
        deadChar.player,
      );
    }
  }
  if (_carriedOff) {
    deadChar.hp = _carriedOff.theHitPointsHeKeeps;
    deadChar.alive = true;
    deadChar.killedThisTurn = false;
    opts.outcome = 'carried off';
    // the items he loses, each drawn at random from those free to change hands (a Mithril relic never), to the REAL
    // hero who struck him down (a battle's copy kept in step), picked as a fleeing hero's is (theItemAHeroLosesToHisFoe)
    const striker =
      (killerChar && asItsGuardReadsIt(killerChar.id) != null
        ? (asItsGuardReadsIt(G.characters) ?? []).find((r: Character | null | undefined) => r?.id === killerChar.id)
        : undefined) ?? killerChar;
    const lost: Item[] = [];
    for (let i = 0; i < _carriedOff.theItemsHeLoses; i++) {
      const held = asItsGuardReadsIt(deadChar.items) ?? [];
      if (!transferableItems(held).length) break;
      const it = theItemAHeroLosesToHisFoe(held, kcRng());
      // a pick from a pack just found not empty, of no gap (the saved schema's); for a gap, a TypeError
      if (!it) throw new TypeError('a pick from a pack fell on a gap');
      deadChar.items = deadChar.items.filter((x) => x !== it);
      applyItemMaxHp(deadChar, it);
      delete it.equipped; // re-slotted by normaliseEquipment on the new owner
      lost.push(it);
    }
    if (striker && lost.length) {
      striker.items = Array.isArray(striker.items) ? striker.items : [];
      lost.forEach((it) => {
        striker.items.push(it);
        _KC_LOOT_GAINED.add(it);
        applyItemMaxHp(striker, it);
      });
      if (killerChar && killerChar !== striker && Array.isArray(killerChar.items) && killerChar.items !== striker.items)
        lost.forEach((it) => {
          if (!killerChar.items.includes(it)) killerChar.items.push(it);
        });
      settleTheItemsAHeroGained(striker, lost);
    }
    _surgLog(
      {
        kind: "a hero's companions carry him off the field",
        heroName: deadChar.name,
        hitPoints: _carriedOff.theHitPointsHeKeeps,
        itemNames: theNamesAsTheLineTellsThem(lost),
        strikerName: striker && lost.length ? striker.name : null,
      },
      {
        ...seenThereInItsProvinceElseByTheWorld(
          {
            actor: deadChar.player,
            realms: [deadChar.player, killerChar?.player ?? null].filter((x) => x != null),
          },
          'battle',
          asItsGuardReadsIt(deadChar.location) ?? undefined,
        ),
        hero: deadChar.id,
        heroes: [deadChar.id, killerChar?.id ?? null].filter((x) => x != null),
        phase: turnContext._logCtx.phase ?? turnContext._currentPhase ?? THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      },
    );
    return false;
  }
  // RANSOM (B-09l item 4, R-401, R-403): a hero struck down in a fight between two heroes by a hero of a realm that takes
  // captives, set to take them, is taken alive instead (heroes/ransom-a-hero-taken-captive-and-his-host-sent-home.ts),
  // after Battlefield Surgery and Fellowship of the Table. A duel before a battle keeps his host on the field for it.
  if (
    opts.aFightBetweenTwoHeroes === true &&
    asItsGuardReadsIt(deadChar.alive) !== false &&
    doesAHeroTakeHisFoeCaptive(turnContext, killerChar, deadChar)
  ) {
    const theLinesHandedBack = opts.lines;
    // (sure: the check found the striker)
    const theCaptor = killerChar ?? deadChar;
    const fact = takeAHeroCaptive(turnContext, deadChar, theCaptor, {
      hisHostStays: opts.keepArmies === true,
      tellItInItsPlace: Array.isArray(theLinesHandedBack),
      theWayAFallenHerosHostIsDispersed: disperseDeadCharArmies,
    });
    if (Array.isArray(theLinesHandedBack))
      theLinesHandedBack.push({ type: 'combat', fact, place: whereACaptureIsTold(turnContext, deadChar) });
    opts.outcome = 'taken captive';
    return false;
  }
  opts.outcome = 'died';
  if (killerChar?.player != null && deadChar.player != null && deadChar.player !== killerChar.player) {
    const _tm = TM(killerChar);
    _tm.duelKills = (Number(_tm.duelKills) || 0) + 1;
  } // MINOR TITLE — The Widowmaker
  // VICTORY (#3): a fallen character keeps a share of each count of his Title merit (content's
  // KC_THE_SHARE_OF_HIS_TITLE_MERIT_A_FALLEN_HERO_KEEPS, B-06n), rounded: killing a rival's champion late can knock
  // them out of a Title race. (Applies to Kings and Heroes alike.)
  if (deadChar.tm) {
    const merit = theMeritByAnyName(deadChar.tm);
    for (const k in merit) {
      merit[k] = Math.round((Number(merit[k]) || 0) * KC_THE_SHARE_OF_HIS_TITLE_MERIT_A_FALLEN_HERO_KEEPS);
    }
  }
  const prov = G.world.provinces[deadChar.location];
  // B-09f (R-308): a hero slain by an Evil realm's hero leaves one stack of that realm's Terror where he fell, unless
  // the slayer's own realm holds the province (R-317, R-321); told to the slayer's realm alone (only an Evil realm sees Terror: R-102)
  if (
    killerChar?.player != null &&
    killerChar.player !== deadChar.player &&
    layTerrorWhereAnEvilRealmsHeroSlaysAHero(turnContext, prov, killerChar.player) &&
    prov
  )
    emit(turnContext, {
      type: 'system',
      fact: {
        kind: "an Evil realm's Terror falls where its hero slays a hero",
        realm: killerChar.player,
        realmName: G.players[killerChar.player]?.name ?? '',
        slayerName: killerChar.name.replace(' (wandering)', ''),
        heroName: deadChar.name,
        provinceName: prov.name,
      },
      audience: { actor: killerChar.player, realms: [killerChar.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
    });
  // Who slew them (2026-10-12, Toby: the battle reports say who beat whom): a record of the killer's name, or the one
  // a caller gives (opts.slainBy: a lair's guardian and its province), TheOneWhoSlewAHero (P1-12d11). Read by
  // disperseDeadCharArmies, which clears it.
  {
    const _by = killerChar?.name ? { killerName: killerChar.name.replace(' (wandering)', '') } : (opts.slainBy ?? null);
    if (_by) deadChar._slainBy = _by;
    else delete deadChar._slainBy;
  }

  // 1. Armies. Normally dispersed at once; a pre-battle-duel death defers this (keepArmies)
  // so the leaderless force can fight the battle first — the caller disperses the survivors.
  //
  // The same must hold however the commander died. If the ground under him is contested, the host
  // stays with the colours and fights on under its senior captain; the end-of-phase sweep only
  // disperses it once the fighting there is actually over.
  const _fellInBattle = !!(prov && prov._battleUnresolved && (asItsGuardReadsIt(deadChar.armies) ?? []).length > 0);
  if (_fellInBattle) {
    deadChar._leaderlessHost = true;
    emit(turnContext, {
      type: 'combat',
      fact: {
        kind: "a fallen commander's host fights on under its senior captain",
        heroName: deadChar.name,
        provinceName: prov.name,
      },
      audience: { actor: deadChar.player, realms: deadChar.player != null ? [deadChar.player] : [], seen: 'battle' },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
    });
  }
  if (!opts.keepArmies && !_fellInBattle) disperseDeadCharArmies(turnContext, deadChar);

  // 2. Items: go to killer if there is one, else to the player's king
  // A Mithril suit is buried with its wearer — it is a granted relic, not spoils (see
  // grantMithrilToDwarves). Passing it on was the route by which a second suit reached a king.
  const deadItems = transferableItems(asItsGuardReadsIt(deadChar.items) ?? []);
  if (deadItems.length > 0) {
    let recipient =
      (killerChar && asItsGuardReadsIt(killerChar.id) != null
        ? (asItsGuardReadsIt(G.characters) ?? []).find((r: Character | null | undefined) => r?.id === killerChar.id)
        : undefined) ?? killerChar; // the REAL killer, never a battle copy
    if (!recipient && deadChar.player !== null) {
      recipient = G.characters.find((c) => c.isKing && c.player === deadChar.player && c.alive && c.id !== deadChar.id);
    }
    if (!recipient && deadChar.player !== null) {
      // King died or no king — give to random alive hero of the player
      const aliveHeroes = G.characters.filter((c) => c.alive && c.player === deadChar.player && c.id !== deadChar.id);
      if (aliveHeroes.length > 0) recipient = aliveHeroes[Math.floor(kcRng() * aliveHeroes.length)];
    }
    if (recipient) {
      // 2026-09-23c — ROOT CAUSE of "the report says he took the king's items but they are not in
      // his pack": this was `recipient.items=(recipient.items||[]).concat(deadItems)`, a NEW array
      // on the real killer. Pooled battles are fought on shallow copies that still hold the OLD
      // array, and syncLeaderCopy then wrote the copy's `items` back over the real record — the loot
      // was wiped the moment the battle ended. Now: loot goes to the REAL character, is pushed IN
      // PLACE (a copy sharing the array sees it too), is mirrored onto a copy with its own array, and
      // is marked so syncLeaderCopy keeps it whatever the copy holds.
      recipient.items = Array.isArray(recipient.items) ? recipient.items : [];
      deadItems.forEach((it) => {
        recipient.items.push(it);
        _KC_LOOT_GAINED.add(it);
        applyItemMaxHp(recipient, it);
      });
      if (
        killerChar &&
        killerChar !== recipient &&
        Array.isArray(killerChar.items) &&
        killerChar.items !== recipient.items
      )
        deadItems.forEach((it) => {
          if (!killerChar.items.includes(it)) killerChar.items.push(it);
        });
      emit(turnContext, {
        type: 'system',
        fact: {
          kind: "a fallen hero's possessions pass on",
          heroName: deadChar.name,
          itemNames: theNamesAsTheLineTellsThem(deadItems),
          recipientName: recipient.name,
        },
        audience: { actor: deadChar.player, realms: [deadChar.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      });
      if (recipient.player != null && recipient.player !== deadChar.player)
        emit(turnContext, {
          type: 'system',
          fact: {
            kind: "a hero takes a fallen foe's possessions",
            recipientName: recipient.name,
            heroName: deadChar.name,
            itemNames: theNamesAsTheLineTellsThem(deadItems),
          },
          audience: { actor: recipient.player, realms: [recipient.player] },
          hero: recipient.id,
          phase: turnContext._logCtx.phase ?? turnContext._currentPhase ?? THE_PHASE_THE_LINE_IS_WRITTEN_IN,
          province: asItsGuardReadsIt(recipient.location) ?? undefined,
        });
      if (recipient.player != null) {
        const _gn = settleTheItemsAHeroGained(recipient, deadItems);
        if (_gn)
          emit(turnContext, {
            type: 'system',
            fact: { kind: "a hero notes how he carries a fallen foe's possessions", theItemsHeGained: _gn },
            audience: { actor: recipient.player, realms: [recipient.player] },
            hero: recipient.id,
            phase: turnContext._logCtx.phase ?? turnContext._currentPhase ?? THE_PHASE_THE_LINE_IS_WRITTEN_IN,
            province: asItsGuardReadsIt(recipient.location) ?? undefined,
          });
      } // item 10
    } else {
      emit(turnContext, {
        type: 'system',
        fact: { kind: "a fallen hero's possessions are lost with no heir", heroName: deadChar.name },
        audience: { actor: deadChar.player, realms: [deadChar.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      });
    }
  }
  deadChar.items = [];

  // THE SOUL TAKEN (B-09h, R-344 to R-348): a hero of a realm Divine Grace returns, slain by a hero of another realm whose
  // creed binds the souls it slays (Undead), is bound to the slayer's realm until its king falls; and Divine Grace never
  // reaches a hero slain on blighted land. Both are marked on his grave, below.
  const theFallensRealm = deadChar.player != null ? G.players[deadChar.player] : null;
  const theFallensRealmRaisesItsFallen = theReturnARealmsAlignmentGivesItsFallen(theFallensRealm?.alignment) !== null;
  const theSlayersRealm = killerChar?.player ?? null;
  // THE SLAYERS (batch C item 3, R-486, R-487): the realm whose hero struck the killing blow or spell is kept on the
  // fallen hero's record, and so on his grave; raised by that realm, he serves it at double wages. A lair's guardian, a
  // neutral guard or a hero of his own realm makes no realm his slayer: under an enemy's Charm, his own is the realm the
  // Charm took him from, as on his grave, so the charmer's hero is his slayer and his own realm's is not.
  if (theSlayersRealm != null && theSlayersRealm !== theRealmAHeroIsHisOwn(deadChar)) {
    noteTheRealmWhoseHeroSlewHim(deadChar, theSlayersRealm);
  }
  const theSoulIsTaken = isTheSoulOfTheFallenTaken({
    theFallensRealmRaisesItsFallen,
    theSlayersAlignment: theSlayersRealm != null ? G.players[theSlayersRealm]?.alignment : undefined,
    theSlayerServesAnotherRealm: theSlayersRealm != null && theSlayersRealm !== deadChar.player,
  });
  const theGraceIsLostOnBlight =
    theFallensRealmRaisesItsFallen && !doesDivineGraceReachAHeroSlainThere(isBlighted(G.world, deadChar.location));
  // 3. Record to graveyard (non-kings only — kings use heir system)
  if (!deadChar.isKing) {
    recordHeroGrave(turnContext, deadChar);
    // Record which players can currently see this death (have a character in same province) These
    // players will see the dead hero in their turn report
    G.players.forEach((p, pi) => {
      const canSee = G.characters.some((ch) => ch.alive && ch.player === pi && ch.location === deadChar.location);
      if (canSee) {
        if (!Array.isArray(p.seenDeadHeroIds)) p.seenDeadHeroIds = [];
        if (!p.seenDeadHeroIds.includes(deadChar.id)) p.seenDeadHeroIds.push(deadChar.id);
        // Also add to persistent known set so they can target with Resurrect in future turns
        if (!Array.isArray(p.knownDeadHeroIds)) p.knownDeadHeroIds = [];
        if (!p.knownDeadHeroIds.includes(deadChar.id)) p.knownDeadHeroIds.push(deadChar.id);
      }
    });
  } else {
    // MONARCH death (item: dead kings resurrectable). Record the fallen king to the graveyard so
    // the player who controlled them — and ONLY that player — may recall them with Resurrect. The
    // body is borne home (home province, or wealthiest owned if home has been lost). Only the
    // MOST RECENTLY fallen monarch of a dynasty is resurrectable: when a new monarch falls, the
    // one they replaced is lost forever (its grave is purged), and so on down the line of
    // succession.
    const pKing = deadChar.player != null ? G.players[deadChar.player] : null;
    // (a pure read: whether his realm's alignment raises its fallen, Divine grace: the alignment abilities' registry)
    const theRealmRaisesItsFallen = theReturnARealmsAlignmentGivesItsFallen(pKing?.alignment) !== null;
    //a DIVINE king is not succeeded — the divine return them, exactly as their heroes
    // (back at the start of the next turn, at half HP on the nearest consecrated ground, without armies or items).
    // The return needs CONSECRATED ground: with none, the king is succeeded like any other.
    if (
      pKing &&
      deadChar.player != null && // (sure: his realm was found by it)
      theRealmRaisesItsFallen &&
      !theSoulIsTaken && // a bound king is succeeded (R-348)
      !theGraceIsLostOnBlight &&
      (asItsGuardReadsIt(pKing.provinces) ?? []).length > 0 &&
      ownedConsecratedProvs(G, deadChar.player).length > 0
    ) {
      deadChar._divineReturn = true;
      emit(turnContext, {
        type: 'system',
        fact: { kind: 'a fallen Divine monarch will rise again on holy ground', heroName: deadChar.name },
        ...seenThereInItsProvinceElseByTheWorld(
          { actor: deadChar.player, realms: [deadChar.player] },
          'there',
          asItsGuardReadsIt(deadChar.location) ?? undefined,
        ),
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      });
    } else if (theRealmRaisesItsFallen && !theSoulIsTaken && !theGraceIsLostOnBlight) {
      emit(turnContext, {
        type: 'system',
        fact: { kind: 'a fallen Divine monarch has no holy ground to return to', heroName: deadChar.name },
        audience: { actor: deadChar.player, realms: [deadChar.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: asItsGuardReadsIt(deadChar.location) ?? undefined,
      });
    } else if (
      // UNDEAD — Lichdom (B-09h, R-342, R-343): the king of a realm that holds land waits to rise at a barrow, not
      // succeeded; whether a barrow is held is asked at the next turn's start
      pKing &&
      deadChar.player != null &&
      doesAKingOfThisAlignmentRiseByLichdom(pKing.alignment) &&
      (asItsGuardReadsIt(pKing.provinces) ?? []).length > 0
    ) {
      deadChar._lichReturn = true;
      emit(turnContext, {
        type: 'system',
        fact: { kind: 'a fallen Undead king waits to rise at a barrow', heroName: deadChar.name },
        audience: { actor: deadChar.player, realms: [deadChar.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: asItsGuardReadsIt(deadChar.location) ?? undefined,
      });
    }
    if (pKing && deadChar.player != null) {
      // (his realm's index is sure: his realm was found by it)
      // The previously-resurrectable monarch (whom this king's line replaced) passes beyond
      // recall. His realm keeps where he lies, which its ancestors still watch (B-09j item 17, R-384).
      const theEarlierKing = pKing._resurrectableMonarchId;
      if (theEarlierKing != null && theEarlierKing !== deadChar.id) {
        const hisGrave = (asItsGuardReadsIt(G.heroGraveyard) ?? []).find((g) => g.id === theEarlierKing);
        if (hisGrave)
          (pKing._gravesOfItsKingsBeyondRecall ??= []).push({ id: hisGrave.id, location: hisGrave.location });
        G.heroGraveyard = (asItsGuardReadsIt(G.heroGraveyard) ?? []).filter((g) => g.id !== theEarlierKing);
      }
      recordHeroGrave(turnContext, deadChar);
      const grec: AMonarchsGraveAsItIsWritten | undefined = (asItsGuardReadsIt(G.heroGraveyard) ?? []).find(
        (g) => g.id === deadChar.id,
      );
      if (grec) {
        grec.isKing = true;
        grec._monarch = true;
        grec.skills = { ...deadChar.skills };
        grec.maxHp = deadChar.maxHp;
        const restId = monarchRestProvId(G, deadChar.player);
        grec.location = restId ?? deadChar.location;
      }
      pKing._resurrectableMonarchId = deadChar.id;
      // The controlling player always knows their own monarch has fallen and where the body lies.
      if (!Array.isArray(pKing.seenDeadHeroIds)) pKing.seenDeadHeroIds = [];
      if (!pKing.seenDeadHeroIds.includes(deadChar.id)) pKing.seenDeadHeroIds.push(deadChar.id);
      if (!Array.isArray(pKing.knownDeadHeroIds)) pKing.knownDeadHeroIds = [];
      if (!pKing.knownDeadHeroIds.includes(deadChar.id)) pKing.knownDeadHeroIds.push(deadChar.id);
    }
  }
  // the soul taken, or the grace lost on blighted land, marked on his grave and told (B-09h, R-344, R-348)
  if (theSoulIsTaken || theGraceIsLostOnBlight) {
    const theGrave = (asItsGuardReadsIt(G.heroGraveyard) ?? []).find((g) => g.id === deadChar.id);
    if (theGrave && theSoulIsTaken && theSlayersRealm != null) theGrave._soulBoundBy = theSlayersRealm;
    if (theGrave && theGraceIsLostOnBlight) theGrave._divineLost = true;
    if (theSoulIsTaken && theSlayersRealm != null)
      emit(turnContext, {
        type: 'system',
        fact: {
          kind: "a Divine hero's soul is taken by an Undead realm's hero",
          heroName: deadChar.name,
          slayerName: killerChar?.name ?? '',
          wasKing: deadChar.isKing,
        },
        audience: { actor: theSlayersRealm, realms: [theSlayersRealm, deadChar.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: asItsGuardReadsIt(deadChar.location) ?? undefined,
      });
    else
      emit(turnContext, {
        type: 'system',
        fact: { kind: 'a Divine hero slain on blighted land is beyond Divine Grace', heroName: deadChar.name },
        audience: { actor: deadChar.player, realms: [deadChar.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: asItsGuardReadsIt(deadChar.location) ?? undefined,
      });
  }
  // any death of the king of a realm that binds souls frees every soul it bound: they return by Divine Grace at the next
  // turn's start as if just fallen (R-346, R-347), even when Lichdom raises him again
  if (
    deadChar.isKing &&
    deadChar.player != null &&
    doesAHeroOfThisAlignmentTakeTheSoulsHeSlays(theFallensRealm?.alignment)
  ) {
    const theFreed = (asItsGuardReadsIt(G.heroGraveyard) ?? []).filter((g) => g._soulBoundBy === deadChar.player);
    theFreed.forEach((g) => {
      delete g._soulBoundBy;
      g._soulFreedOnTurn = G.turn;
    });
    if (theFreed.length > 0)
      emit(turnContext, {
        type: 'system',
        fact: {
          kind: 'the souls a fallen Undead king held bound are freed',
          kingName: deadChar.name,
          heroNames: theFreed.map((g) => g.name),
        },
        audience: {
          actor: deadChar.player,
          realms: [deadChar.player, ...theFreed.flatMap((g) => (g.player != null ? [g.player] : []))],
        },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      });
  }
  deadChar.alive = false;
  deadChar.killedThisTurn = true;
  // a vow is kept until its hero dies (B-09b, Swear a Vow): it is free to swear again, and a hero raised from the dead
  // holds none
  delete deadChar.vow;
  try {
    recordForTheStatistics(turnContext, {
      kind: "a hero's death, for the statistics",
      record: {
        ph: turnContext._logCtx.phase ?? turnContext._currentPhase,
        charId: deadChar.id,
        name: deadChar.name,
        pi: deadChar.player,
        king: Boolean(asItsGuardReadsIt(deadChar.isKing)),
        prov: deadChar.location,
        killerPi: killerChar?.player ?? null,
        killerId: killerChar ? killerChar.id : null,
        how: (opts.cause ?? '') || (killerChar ? (killerChar.player != null ? 'character' : 'neutral') : 'other'),
      },
    });
  } catch {
    // the statistics never stop a hero's death
  }
  flushDeferredSkillLogsFor(turnContext, deadChar.id); // rises earned before death are reported now, not after the fight
  delete deadChar._defend;
  delete deadChar._pursuit; // the dead keep no watch and chase nobody
  return true;
}
