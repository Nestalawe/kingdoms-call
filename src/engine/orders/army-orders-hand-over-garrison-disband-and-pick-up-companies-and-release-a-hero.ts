import { THE_ORDERS_A_HERO_GIVES_IN_A_SEASON } from '../rules-on-plain-values/the-orders-a-hero-gives-in-a-season-and-the-hit-points-he-has-when-his-maximum-is-not-written.ts';
import { theVowWhoseBondForbidsAHeroToLeadCompanies } from '../rules-on-plain-values/the-vow-a-hero-holds-and-the-vows-still-free-among-his-realms-heroes.ts';
import {
  KC_A_HEROS_WAGE_IN_SERVICE,
  KC_UNIT_CLASS,
  THE_RACE_A_COMPANY_OR_PROVINCE_OF_NO_RACE_READS_AS,
} from '../../content/kingdoms-call-data.ts';
import { beastCommandRoom, theBeastCommandAsALineTellsIt } from '../world/tables.ts';
import { theAlignmentOfTheRealmAHeroServes } from '../heroes/skills-and-hp.ts';
import { unitAsItsRealmSeesIt } from '../rules-on-plain-values/beasts-a-hero-may-lead-and-the-druid-each-unit-needs.ts';
import {
  aHandOverOnOpenWaterIsRefusedOnTheAccountOf,
  theCompaniesALeaderTakesAboardOnOpenWater,
  theCompaniesALeaderTakesUpToHisBeastCommandsRoom,
  aHeroMayGarrisonOrTakeUpTheGarrisonOf,
  theGarrisonPlacesAPickUpTakes,
  theRisenDeadFollowAHandOverTo,
  theCompanyANameOfAHandOverOrADisbandTakes,
  whereAHandOversRisenDeadGo,
} from '../rules-on-plain-values/the-items-a-send-item-hands-over-and-the-companies-a-hand-over-or-a-pick-up-moves.ts';
import { theWageOfAHeroInService } from '../rules-on-plain-values/alignments-and-a-wandering-heros-hire-wage.ts';
import { isCharmedNow, isPreOrderRef, noteServedRealm, orderCharRef } from '../heroes/charms-and-neutrals.ts';
import {
  emit,
  notifyTarget,
  THE_HERO_WHOSE_ORDER_IS_RESOLVING,
  THE_PHASE_THE_LINE_IS_WRITTEN_IN,
} from '../turn/events-and-their-audiences.ts';
import { newMercId } from '../turn/mercenary-ids-and-battle-records.ts';
import { isOpenSea } from '../units/sea-lift-stranding-and-retreats.ts';
import { hisHullsCarryDoubleByHisNavalMastery, refreshMovePool } from '../units/movement-pools.ts';
import { theUnitsAsTheLineNamesThem } from '../battle/the-facts-a-battles-lines-record.ts';
import { theProvinceIsHanded } from './recruit-and-hire-orders-companies-mercenaries-and-heroes.ts';
import { theOneTakenOut } from './spells/what-an-action-spell-of-the-cast-spell-order-is-handed.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import type { Army, Character, Item, Province, Realm } from '../../schemas/saved-game-state.ts';
import type { TurnContext } from '../turn/context.ts';

// ── THE ARMY ORDERS ──
// Leave/Transfer Army (companies handed to a comrade beside him, or left in the garrison of a province the realm
// holds), Release Hero (a hero leaves the realm's service a wanderer), Disband Army (companies become bands of
// mercenaries) and Pick Up Army (companies taken from the garrison, or by an old order from a comrade), each once
// processOrder has read the order and checked he may act (a hero held by an enchantment won't disband). Each takes the
// turn's context first (src/engine/turn/context.ts), then the values processOrder worked out before it that it reads,
// in the order processOrder declares them. Each body keeps processOrder's indent, and returns where processOrder's
// case would break.
/** A hero's points of movement in a pool refreshMovePool has just set for him (it sets both pools, for any hero); for
 *  none, a TypeError. */
function thePointsTheRefreshLeft(pool: Readonly<Record<number, number>>, heroId: number): number {
  const points = pool[heroId];
  if (points === undefined) throw new TypeError('refreshMovePool left a hero no points');
  return points;
}
// Leave/Transfer Army: companies handed to a comrade beside him, or left in the garrison of a province the realm holds.
export function resolveLeaveOrTransferArmyOrder(
  turnContext: TurnContext,
  c: Character,
  ph: number,
  target: string,
  extra: string,
  prov: Province | undefined,
) {
  const { G, movePoints, seaMovePoints } = turnContext;
  // a pre-order hero's synthetic id is a CHARACTER recipient — parseInt gave NaN, which fell
  // through to the garrison branch and quietly garrisoned the troops (2026-09-23).
  const _synRecip = isPreOrderRef(extra);
  const recipId = _synRecip ? (orderCharRef(G, extra)?.id ?? -99) : parseInt(extra);
  if ((asItsGuardReadsIt(c.armies) ?? []).length === 0) {
    emit(turnContext, {
      type: 'system',
      fact: { kind: 'a hero has no companies to hand over', heroName: c.name },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
    return;
  }
  theProvinceIsHanded(prov);
  // ── Validate the recipient BEFORE moving any troops ──
  // found by his id, not his place in the list
  const recip2 = _synRecip
    ? orderCharRef(G, extra)
    : recipId >= 0
      ? (G.characters.find((x) => x.id === recipId) ?? null)
      : null;
  if (recipId >= 0 || _synRecip) {
    // Transfer to another character: must be one of THIS player's own living characters,
    // standing in the same province. Never a neutral hero or another player's character.
    if (!recip2 || !recip2.alive || recip2.player !== c.player || recip2.location !== c.location) {
      // Name where they went: the commonest cause is a general on Defend who rode out to a
      // threatened neighbour at the top of the phase, before this transfer resolved.
      const _rp =
        recip2?.alive && recip2.player === c.player && asItsGuardReadsIt(recip2.location) != null
          ? G.world.provinces[recip2.location]
          : null;
      emit(turnContext, {
        type: 'system',
        fact:
          _rp && recip2
            ? {
                kind: 'the comrade named to take the companies had already marched on',
                heroName: c.name,
                recipientName: recip2.name,
                provinceName: _rp.name,
              }
            : {
                kind: 'companies can be handed only to a comrade of the realm standing here',
                heroName: c.name,
                provinceName: prov.name,
              },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: prov.id,
      });
      return;
    }
    // A comrade whose vow's bond forbids him companies (the Vow of Mercy) is handed none
    const theVowThatForbidsHimCompanies = theVowWhoseBondForbidsAHeroToLeadCompanies(recip2);
    if (theVowThatForbidsHimCompanies !== null) {
      emit(turnContext, {
        type: 'system',
        fact: {
          kind: 'a comrade whose vow forbids him companies is handed none',
          heroName: c.name,
          recipientName: recip2.name,
          vow: theVowThatForbidsHimCompanies,
        },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: prov.id,
      });
      return;
    }
  } else {
    // Garrison: only allowed in a province the player actually controls.
    if (!aHeroMayGarrisonOrTakeUpTheGarrisonOf(prov.owner, c.player)) {
      emit(turnContext, {
        type: 'system',
        fact: {
          kind: 'a hero cannot garrison companies in a province his realm does not hold',
          heroName: c.name,
          provinceName: prov.name,
        },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: prov.id,
      });
      return;
    }
  }
  const _leaveOrig = (asItsGuardReadsIt(c.armies) ?? []).slice(); // restored if the transfer would leave anyone unshipped at sea
  let removed: Army[] = [];
  if (target === 'all') {
    removed = [...c.armies];
    c.armies = [];
  } else {
    // Comma-separated list of army types to leave
    const targets = target
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    targets.forEach((t) => {
      if (t === 'all') {
        removed.push(...c.armies);
        c.armies = [];
      } else {
        const idx = theCompanyANameOfAHandOverOrADisbandTakes(c.armies, t);
        if (idx >= 0) removed.push(...c.armies.splice(idx, 1));
      }
    });
  }
  if (removed.length === 0) {
    emit(turnContext, {
      type: 'system',
      fact: { kind: 'the companies named to hand over are not in the column', heroName: c.name },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
    return;
  }
  // 2026-09-23c (the owner): on open water nobody may be left unshipped — refuse a transfer that
  // leaves the giver's remaining column, or the recipient's, with too few hulls to carry it (the rule the order form
  // asks too: R-171).
  if (isOpenSea(prov)) {
    const refusedOnTheAccountOf = aHandOverOnOpenWaterIsRefusedOnTheAccountOf(
      {
        companies: asItsGuardReadsIt(c.armies) ?? [],
        hullsCarryDouble: hisHullsCarryDoubleByHisNavalMastery(c),
      },
      recip2
        ? {
            companies: (asItsGuardReadsIt(recip2.armies) ?? []).concat(removed),
            hullsCarryDouble: hisHullsCarryDoubleByHisNavalMastery(recip2),
          }
        : null,
    );
    if (refusedOnTheAccountOf) {
      c.armies = _leaveOrig;
      emit(turnContext, {
        type: 'system',
        fact: {
          kind: 'a hand-over out on open water is refused',
          heroName: c.name,
          units: theUnitsAsTheLineNamesThem(removed),
          recipientName: recip2 ? recip2.name : null,
          provinceName: prov.name,
          why:
            refusedOnTheAccountOf === 'the giver' || !recip2
              ? { kind: "the giver's remaining ships would be too few to carry his column" }
              : { kind: "the recipient's ships could not carry the companies", recipientName: recip2.name },
        },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: prov.id,
      });
      return;
    }
  }

  // (Move-pool recomputation after the transfer is handled by refreshMovePool below, which fully
  // recomputes land + sea pools and sea capability from the remaining force — superseding the
  // old partial sea-only un-stick. In particular a MIXED force that becomes all-flying after
  // a land army is peeled off regains its sea reach, and a force that sheds a slow unit
  // regains pace.)

  // Skeletal armies refuse to follow non-Undead commanders
  const recipIsUndead2 = theRisenDeadFollowAHandOverTo(
    recip2
      ? {
          alignment: recip2.alignment,
          hisRealmsAlignment: recip2.player !== null ? G.players[recip2.player]?.alignment : null,
        }
      : null,
  );
  const _byTheDead = whereAHandOversRisenDeadGo(removed, recipIsUndead2, unitAsItsRealmSeesIt);
  const skelTransfer = _byTheDead.toTheirGraves;
  if (skelTransfer.length > 0) {
    emit(turnContext, {
      type: 'system',
      fact: {
        kind: 'risen dead refuse to follow a commander who is not Undead',
        units: theUnitsAsTheLineNamesThem(skelTransfer),
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
    });
    removed = _byTheDead.handed; // remove skeletal from transfer
    if (removed.length === 0) return; // nothing left to transfer
  }

  // 2026-10-12: beasts beyond the recipient's Druid stay with the giver.
  if (recip2) {
    const _byTheRoom = theCompaniesALeaderTakesUpToHisBeastCommandsRoom(
      removed,
      beastCommandRoom(recip2, G.characters, theAlignmentOfTheRealmAHeroServes(G.players, recip2)),
      unitAsItsRealmSeesIt,
    );
    const _stay: Army[] = _byTheRoom.left;
    removed = _byTheRoom.taken;
    if (_stay.length) {
      c.armies = (asItsGuardReadsIt(c.armies) ?? []).concat(_stay);
      emit(turnContext, {
        type: 'hire',
        fact: {
          kind: "beasts beyond the recipient's beast command stay with the giver",
          beastCommand: theBeastCommandAsALineTellsIt(
            recip2,
            G.characters,
            theAlignmentOfTheRealmAHeroServes(G.players, recip2),
          ),
          units: theUnitsAsTheLineNamesThem(_stay),
          heroName: c.name,
        },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: prov.id,
      });
      if (!removed.length) {
        refreshMovePool(turnContext, c);
        return;
      }
    }
  }
  if (recip2) {
    recip2.armies = (asItsGuardReadsIt(recip2.armies) ?? []).concat(removed);
    emit(turnContext, {
      type: 'hire',
      fact: {
        kind: 'a hero hands companies to a comrade',
        heroName: c.name,
        units: theUnitsAsTheLineNamesThem(removed),
        recipientName: recip2.name,
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
    });
    // notify the receiving commander in their own section.
    notifyTarget(
      turnContext,
      recip2,
      {
        kind: 'a comrade takes command of companies handed to him',
        recipientName: recip2.name,
        units: theUnitsAsTheLineNamesThem(removed),
        heroName: c.name,
        provinceName: prov.name,
      },
      ph,
      'hire',
    );
    // Recompute BOTH move pools for giver and recipient: the giver may now be faster (a slow
    // unit left) and the recipient may now be slower (a slow unit joined). refreshMovePool
    // preserves points already spent this turn, so neither refunds nor double-charges moves.
    refreshMovePool(turnContext, c);
    refreshMovePool(turnContext, recip2);
    return;
  }
  prov.garrisonArmies = (asItsGuardReadsIt(prov.garrisonArmies) ?? []).concat(removed);
  emit(turnContext, {
    type: 'hire',
    fact: {
      kind: 'a hero leaves companies in the garrison',
      heroName: c.name,
      unitTypes: removed.map((a) => a.type),
      provinceName: prov.name,
    },
    audience: { actor: c.player, realms: [c.player] },
    hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
    phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    province: prov.id,
  });
  // Recompute the move pool from the REMAINING force. Dropping a slow unit correctly frees up
  // the faster pace for the rest of the turn; dropping ALL armies gives foot-passage (land 5
  // / sea 5), which is why a hero who hands off his whole army can still march — including
  // onto the sea. Points already spent this turn are preserved.
  refreshMovePool(turnContext, c);
  if ((asItsGuardReadsIt(c.armies) ?? []).length === 0) {
    emit(turnContext, {
      type: 'move',
      fact: {
        kind: 'a hero who left every company behind travels light',
        heroName: c.name,
        provinceName: prov.name,
        landMovePoints: thePointsTheRefreshLeft(movePoints, c.id),
        seaMovePoints: thePointsTheRefreshLeft(seaMovePoints, c.id),
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
    });
  }
  return;
}
// Release Hero: a hero leaves the realm's service a wanderer, with what he carries.
export function resolveReleaseHeroOrder(
  turnContext: TurnContext,
  c: Character,
  ph: number,
  prov: Province | undefined,
  player: Realm | undefined,
) {
  const { G } = turnContext;
  // ── RELEASE HERO ── dismiss a hero from the realm's service. They become an ordinary
  // wandering hero (player===null, not a guard), keep every magic item they carry, keep their
  // skills/HP, and can be hired by anyone from NEXT turn (never re-hired the same turn they
  // were let go). Refused for kings and for a hero still leading any army — the troops must
  // be transferred, garrisoned or disbanded first. The hero's remaining orders this turn are
  // dropped.
  if (c.isKing) {
    emit(turnContext, {
      type: 'system',
      fact: { kind: 'a king cannot release himself from his own service', heroName: c.name },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
    return;
  }
  if (c.player == null) {
    return;
  }
  // The rulebook's Charm: "While charmed they will not send their items away, nor be released from service" — a hero
  // seized from an enemy, or swayed from the wilds this turn (isCharmedNow), as the order form, which hides the order.
  if (isCharmedNow(G, c)) {
    emit(turnContext, {
      type: 'system',
      fact: { kind: 'a hero held by a charm this season cannot be released', heroName: c.name },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
    return;
  }
  if ((asItsGuardReadsIt(c.armies) ?? []).length > 0) {
    emit(turnContext, {
      type: 'system',
      fact: { kind: 'a hero leading companies cannot be released', heroName: c.name, companies: c.armies.length },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
    return;
  }
  const _relPi = c.player,
    _relPl = player;
  const _itemNames = (asItsGuardReadsIt(c.items) ?? []).map((it: Item | null | undefined) => (it?.name ?? '') || null);
  if (_relPl) {
    _relPl.heroes = (asItsGuardReadsIt(_relPl.heroes) ?? []).filter((id) => id !== c.id);
  }
  noteServedRealm(c, c.player); // the releasing realm stays in their service history
  c.player = null;
  c._isNeutralGuard = false;
  delete c._isHeir;
  delete c.hiredInPhase;
  delete c._pursuit;
  c._releasedTurn = G.turn;
  c._releasedBy = _relPi;
  delete c._hireAlignWage;
  delete c._paysDoubleTo; // the double wage of a realm that slew him ends with his service to it (R-486)
  c.pay = theWageOfAHeroInService(KC_A_HEROS_WAGE_IN_SERVICE.theAllegianceOfAHeroNeverHired, c); // wandering default; the real asking price is rebuilt at the hire desk (alignment + skill premium)
  const hisOrders = G.turnOrders[c.id];
  if (hisOrders) for (let p2 = ph + 1; p2 < THE_ORDERS_A_HERO_GIVES_IN_A_SEASON; p2++) hisOrders[p2] = null;
  theProvinceIsHanded(prov);
  emit(turnContext, {
    type: 'hire',
    fact: {
      kind: "a hero is released from the realm's service",
      heroName: c.name,
      realmName: _relPl ? _relPl.name : null,
      provinceName: prov.name,
      itemNames: _itemNames,
    },
    audience: { actor: _relPi, realms: [_relPi] },
    province: prov.id,
    hero: c.id,
    phase: ph,
  });
  return;
}
// Disband Army: companies become bands of mercenaries where he stands (the risen dead crumble).
export function resolveDisbandArmyOrder(
  turnContext: TurnContext,
  c: Character,
  target: string,
  prov: Province | undefined,
) {
  const { G, movePoints, seaMovePoints } = turnContext;
  // Disband armies — they become wandering mercenaries (skeletal armies just die)
  if ((asItsGuardReadsIt(c.armies) ?? []).length === 0) {
    emit(turnContext, {
      type: 'system',
      fact: { kind: 'a hero has no companies to disband', heroName: c.name },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
    return;
  }
  let disbanding: Army[] = [];
  if (target === 'all') {
    disbanding = [...c.armies];
    c.armies = [];
  } else {
    const targets = target
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    targets.forEach((t) => {
      const idx = theCompanyANameOfAHandOverOrADisbandTakes(c.armies, t);
      if (idx >= 0) disbanding.push(...c.armies.splice(idx, 1));
    });
  }
  if (disbanding.length === 0) {
    emit(turnContext, {
      type: 'system',
      fact: { kind: 'the companies named to disband are not in the column', heroName: c.name },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
    return;
  }

  theProvinceIsHanded(prov);
  // Skeletal armies cannot become mercenaries — they return to death
  const skelDisbanded = disbanding.filter((a) => a._isSkeletal);
  if (skelDisbanded.length > 0) {
    emit(turnContext, {
      type: 'system',
      fact: {
        kind: 'risen dead cannot be disbanded as mercenaries',
        units: theUnitsAsTheLineNamesThem(skelDisbanded),
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
    });
    disbanding = disbanding.filter((a) => !a._isSkeletal);
    if (disbanding.length === 0) return;
  }

  // Create mercenary army objects in the province
  if (!asItsGuardReadsIt(G.mercenaries)) G.mercenaries = [];
  const SEA_TYPES_D = new Set(KC_UNIT_CLASS.sea);
  disbanding.forEach((army) => {
    const merc = {
      id: newMercId(turnContext),
      type: army.type,
      quality: army.quality,
      race: army.race || THE_RACE_A_COMPANY_OR_PROVINCE_OF_NO_RACE_READS_AS,
      unitName: army.unitName || army.type,
      location: prov.id,
      isSea: SEA_TYPES_D.has(army.type),
    };
    G.mercenaries.push(merc);
    emit(turnContext, {
      type: 'hire',
      fact: {
        kind: 'a hero disbands a company into a mercenary band',
        heroName: c.name,
        unitName: army.unitName,
        unitType: army.type,
        quality: army.quality,
        provinceName: prov.name,
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
    });
  });

  // Recompute the move pool from the remaining force — disbanding a slow unit frees up pace
  // for the rest of the turn, and disbanding everything restores foot-passage (land 5 / sea
  // 5). Points already spent this turn are preserved.
  refreshMovePool(turnContext, c);
  if ((asItsGuardReadsIt(c.armies) ?? []).length === 0) {
    emit(turnContext, {
      type: 'move',
      fact: {
        kind: 'a hero who disbanded every company travels light',
        heroName: c.name,
        landMovePoints: thePointsTheRefreshLeft(movePoints, c.id),
        seaMovePoints: thePointsTheRefreshLeft(seaMovePoints, c.id),
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
    });
  }
  return;
}
// Pick Up Army: companies taken from the garrison where he stands (or, by an old order, from a comrade), as many as his Druid and his ships allow.
export function resolvePickUpArmyOrder(
  turnContext: TurnContext,
  c: Character,
  // words, as processOrder hands it; as wide as the body's guards and its conversions to words (none, or a number)
  target: string | number | null | undefined,
  prov: Province | undefined,
) {
  const { G, movePoints, seaMovePoints } = turnContext;
  theProvinceIsHanded(prov);
  const _pickBefore = (asItsGuardReadsIt(c.armies) ?? []).slice();
  let _pickSrc = null; // for the at-sea capacity check below
  // R-180: a garrison is taken up only in a province his own realm holds, as Leave/Transfer Army garrisons only there
  // (a comrade's company, by an old order, is no garrison)
  const theGarrisonIsNotHisRealms = (): boolean => {
    if (aHeroMayGarrisonOrTakeUpTheGarrisonOf(prov.owner, c.player)) return false;
    emit(turnContext, {
      type: 'system',
      fact: {
        kind: 'a hero cannot take up the garrison of a province his realm does not hold',
        heroName: c.name,
        provinceName: prov.name,
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
    });
    return true;
  };
  if (((target ?? '') || '').toString().trim().toLowerCase() === 'all') {
    // Pick up ALL unled (garrison) armies in the province.
    if (theGarrisonIsNotHisRealms()) return;
    const garr = asItsGuardReadsIt(prov.garrisonArmies) ?? [];
    if (garr.length === 0) {
      emit(turnContext, {
        type: 'system',
        fact: { kind: 'a hero finds no garrison companies to take up', heroName: c.name, provinceName: prov.name },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      });
      return;
    }
    const n = garr.length;
    c.armies = asItsGuardReadsIt(c.armies) ?? [];
    for (const i of theGarrisonPlacesAPickUpTakes(target, garr.length)) {
      c.armies.push(...garr.splice(i, 1));
    }
    prov.garrisonArmies = [];
    emit(turnContext, {
      type: 'hire',
      fact: {
        kind: 'a hero takes command of the whole garrison',
        heroName: c.name,
        companies: n,
        provinceName: prov.name,
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
    });
  } else if (
    String((target ?? '') || '')
      .trim()
      .toLowerCase()
      .startsWith('merc:')
  ) {
    // mercenaries are NOT taken up by Pick Up Army — they answer to gold, not to the
    // ground, and are taken into service through Recruit Armies. The order form doesn't
    // offer them; this branch only catches a stale saved order and declines it rather than
    // silently spending the treasury on a band the player can't see.
    emit(turnContext, {
      type: 'system',
      fact: { kind: 'mercenaries are not taken up with a Pick Up order', heroName: c.name },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
    });
    return;
  } else if (/(^|,)\s*g:\d+/i.test(String((target ?? '') || ''))) {
    // pick up a SELECTION of unled garrison units by index (the form's "g:0,g:2"), the highest first.
    if (theGarrisonIsNotHisRealms()) return;
    const garr = asItsGuardReadsIt(prov.garrisonArmies) ?? [];
    const uniq = theGarrisonPlacesAPickUpTakes(target, garr.length);
    if (uniq.length === 0) {
      emit(turnContext, {
        type: 'system',
        fact: {
          kind: 'a hero finds no matching garrison companies to take up',
          heroName: c.name,
          provinceName: prov.name,
        },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: prov.id,
      });
      return;
    }
    const picked: Army[] = [];
    uniq.forEach((i) => {
      picked.push(...garr.splice(i, 1));
    });
    c.armies = asItsGuardReadsIt(c.armies) ?? [];
    picked.forEach((a) => c.armies.push(a));
    emit(turnContext, {
      type: 'hire',
      fact: {
        kind: 'a hero takes command of companies chosen from the garrison',
        heroName: c.name,
        units: theUnitsAsTheLineNamesThem(picked),
        provinceName: prov.name,
      },
      audience: { actor: c.player, realms: [c.player] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: prov.id,
    });
  } else {
    // Legacy paths: a numeric character id (take an army from another of your characters), or
    // the "-1[:i]" form older orders write (take one garrison unit). Kept for stale saved
    // orders.
    const srcId = parseInt(String(target));
    if (srcId >= 0) {
      const src = G.characters.find((x) => x.id === srcId); // by his id, not his place in the list
      // `!src.alive`: without it a stale saved order would strip the armies off a comrade
      // who fell EARLIER THIS TURN — the one order besides Resurrect that could reach a
      // dead character. A fallen commander's troops are handled by the death routine (they
      // scatter or pass to the king); they are not there to be picked up.
      if (
        !src ||
        !src.alive ||
        src.location !== c.location ||
        src.player !== c.player ||
        (asItsGuardReadsIt(src.armies) ?? []).length === 0
      ) {
        emit(turnContext, {
          type: 'system',
          fact: { kind: "a hero cannot take up a comrade's company", heroName: c.name },
          audience: { actor: c.player, realms: [c.player] },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        });
        return;
      }
      const army = theOneTakenOut(src.armies, src.armies.length - 1);
      c.armies = asItsGuardReadsIt(c.armies) ?? [];
      c.armies.push(army);
      _pickSrc = src;
      emit(turnContext, {
        type: 'hire',
        fact: {
          kind: "a hero takes command of a comrade's company",
          heroName: c.name,
          unitName: army.unitName,
          unitType: army.type,
          quality: army.quality,
          comradeName: src.name,
        },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: prov.id,
      });
    } else {
      if (theGarrisonIsNotHisRealms()) return;
      const army = (asItsGuardReadsIt(prov.garrisonArmies) ?? []).pop();
      if (!army) {
        emit(turnContext, {
          type: 'system',
          fact: { kind: 'a hero finds no garrison companies to take up', heroName: c.name, provinceName: prov.name },
          audience: { actor: c.player, realms: [c.player] },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        });
        return;
      }
      c.armies = asItsGuardReadsIt(c.armies) ?? [];
      c.armies.push(army);
      emit(turnContext, {
        type: 'hire',
        fact: {
          kind: 'a hero takes up a company from the garrison',
          heroName: c.name,
          unitName: army.unitName,
          unitType: army.type,
          quality: army.quality,
          provinceName: prov.name,
        },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: prov.id,
      });
    }
  }
  // 2026-10-12: beasts taken up beyond the leader's Druid go back where they came from.
  {
    const _new = (asItsGuardReadsIt(c.armies) ?? []).filter((a) => !_pickBefore.includes(a));
    const _room = beastCommandRoom(
      { ...c, armies: _pickBefore },
      G.characters,
      theAlignmentOfTheRealmAHeroServes(G.players, c),
    );
    const { taken: _keepN, left: _backB } = theCompaniesALeaderTakesUpToHisBeastCommandsRoom(
      _new,
      _room,
      unitAsItsRealmSeesIt,
    );
    if (_backB.length) {
      c.armies = _pickBefore.concat(_keepN);
      if (_pickSrc) _pickSrc.armies = (asItsGuardReadsIt(_pickSrc.armies) ?? []).concat(_backB);
      else prov.garrisonArmies = (asItsGuardReadsIt(prov.garrisonArmies) ?? []).concat(_backB);
      emit(turnContext, {
        type: 'hire',
        fact: {
          kind: "beasts taken up beyond the leader's beast command go back",
          beastCommand: theBeastCommandAsALineTellsIt(c, G.characters, theAlignmentOfTheRealmAHeroServes(G.players, c)),
          units: theUnitsAsTheLineNamesThem(_backB),
          comradeName: _pickSrc ? _pickSrc.name : null,
          provinceName: prov.name,
        },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: prov.id,
      });
    }
  }
  // 2026-09-23c (the owner): at sea a character takes aboard only what his ships (and flyers) can
  // carry — units taken in order while they fit; the rest go back where they came from (the rule the order form asks
  // too: R-171).
  if (isOpenSea(prov)) {
    const _new = (asItsGuardReadsIt(c.armies) ?? []).filter((a) => !_pickBefore.includes(a));
    const { aboard, back: _back } = theCompaniesALeaderTakesAboardOnOpenWater(
      { companies: _pickBefore, hullsCarryDouble: hisHullsCarryDoubleByHisNavalMastery(c) },
      _new,
    );
    c.armies = _pickBefore.concat(aboard);
    if (_back.length) {
      if (_pickSrc) _pickSrc.armies = (asItsGuardReadsIt(_pickSrc.armies) ?? []).concat(_back);
      else prov.garrisonArmies = (asItsGuardReadsIt(prov.garrisonArmies) ?? []).concat(_back);
      emit(turnContext, {
        type: 'hire',
        fact: {
          kind: "units the leader's ships cannot carry on open water stay behind",
          units: theUnitsAsTheLineNamesThem(_back),
          heroName: c.name,
          comradeName: _pickSrc ? _pickSrc.name : null,
          provinceName: prov.name,
        },
        audience: { actor: c.player, realms: [c.player] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: prov.id,
      });
    }
  }
  // Recompute the move pool from the new force — picking up a slow army reduces pace. Uses
  // the shared computation (so March/Naval/Swift bonuses apply consistently) and preserves
  // points already spent this turn.
  refreshMovePool(turnContext, c);
  emit(turnContext, {
    type: 'move',
    fact: {
      kind: 'a hero now leads his column',
      heroName: c.name,
      companies: (asItsGuardReadsIt(c.armies) ?? []).length,
      landMovePoints: thePointsTheRefreshLeft(movePoints, c.id),
      seaMovePoints: thePointsTheRefreshLeft(seaMovePoints, c.id),
    },
    audience: { actor: c.player, realms: [c.player] },
    hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
    phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
  });
  return;
}
