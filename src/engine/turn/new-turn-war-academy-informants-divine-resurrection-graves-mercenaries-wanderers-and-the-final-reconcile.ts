import { A_PROVINCES_FULL_MAP } from '../rules-on-plain-values/the-share-of-a-province-an-explore-order-maps.ts';
import { kcRng } from '../rng.ts';
import { doesAProvinceHoldABarrowARealmHasFound } from '../world/the-barrows-and-ritual-sites-a-realm-has-found.ts';
import {
  doTheGravesOfAProvinceRot,
  theGravesOfTheBarrowsRefilled,
} from '../world/the-barrow-dead-graves-that-keep-and-fill-in-a-barrow.ts';
import { QUALITY_TIERS } from '../army-tables.ts';
import {
  doesDivineGraceAwaitThisGrave,
  nearestConsecratedProv,
  normaliseStrandedGuards,
  theTurnDivineGraceReturnsHim,
} from '../heroes/fame-and-consecration.ts';
import { liftConsecratedGround } from '../world/the-marks-on-a-province-consecrated-ground-terror-and-enslave.ts';
import {
  doARealmsDiscoveriesChartAProvince,
  doARealmsDiscoveriesHealTheWounded,
  doARealmsDiscoveriesNameAnUnseenCaptain,
  theChanceARealmsDiscoveriesPromoteTheCapitalsArmies,
  theDiscoveriesThatHealAWoundedHero,
  theHpARealmsDiscoveriesHealAWoundedHeroBy,
  DISC_BY_ID,
  theRateARealmsDiscoveriesLetTheGravesRotAt,
} from '../rules/the-registry-of-discovery-effects.ts';
import { homeProvinceIdFor } from '../grand-design.ts';
import { reconcileProvinceCharacters } from '../world/province-bookkeeping-and-rallied-garrisons.ts';
import { normaliseEquipment } from '../rules-on-plain-values/the-items-a-hero-wears-each-slots-room-and-what-an-equip-items-order-puts-on.ts';
import { isHiddenByInvisibilityFrom } from '../heroes/effective-skills-and-hidden-heroes.ts';
import {
  emit,
  THE_HERO_WHOSE_ORDER_IS_RESOLVING,
  THE_PHASE_THE_LINE_IS_WRITTEN_IN,
} from './events-and-their-audiences.ts';
import type { TurnContext } from './context.ts';
import type { TheFactOfANewTurnsLine } from './the-facts-the-new-turns-lines-record.ts';
import { theOneThePickFell } from '../orders/spells/what-an-action-spell-of-the-cast-spell-order-is-handed.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import {
  doesARealmsAlignmentDrawTheBandsToItsCapital,
  theReturnARealmsAlignmentGivesItsFallen,
} from '../rules/the-registry-of-alignment-abilities.ts';
import { theStepAMercenaryBandTakesTowardTheLeague } from '../rules-on-plain-values/the-step-a-mercenary-band-takes-toward-the-nearest-capital-of-the-league.ts';
import {
  doesAKingOfThisAlignmentRiseByLichdom,
  theBarrowAKingRisesAt,
  theHealthALichRisesWith,
  theRiseLichdomGives,
} from '../rules-on-plain-values/lichdom-an-undead-king-who-falls-rises-at-the-nearest-barrow-his-realm-holds.ts';
import { hexDistP } from '../world/map-helpers.ts';
import { areAllied } from '../realms/relations-and-captures.ts';
import type { Character, GameState, Grave, Province } from '../../schemas/saved-game-state.ts';

/** The state as the new turn's end clears it: the turn's lists of the heroes raised and the orders held for the
 *  Resurrect, Charm, Hire and Synthesis orders (none in the saved state's schema: each deleted, never read here). */
type TheStateAsTheNewTurnClearsIt = GameState & {
  _resurrectedThisTurn?: unknown;
  _pendingResurrectOrders?: unknown;
  _pendingCharmOrders?: unknown;
  _pendingHireOrders?: unknown;
  _pendingSynthPlans?: unknown;
};
/** The six hexes around a province, as row and column steps (by the row's parity). */
type TheStepsToTheHexesAround = readonly (readonly [row: number, col: number])[];
/** The grade above a company's, which the War Academy drills it to: the company is below the top grade (the four
 *  below it), so there is one; for none, a TypeError. */
function theGradeAbove(tiers: readonly string[], idx: number): string {
  const above = tiers[idx + 1];
  if (above === undefined) throw new TypeError('a company below the top grade has a grade above it');
  return above;
}

// ── THE NEW TURN, SECOND PART ─────────────────────────────────────────────────────────────────────────────────────
// Once the new turn's first part is done (new-turn-counter-king-succession-summons-and-spells-end-and-the-grand-designs.ts:
// the counter moved on, heirs crowned, the turn's summons and spells ended), the rest of the new turn, in this order:
//   1. the War Academy (sd08) may drill each company a realm's heroes keep in its founding capital up a grade, while
//      the realm holds it (R-560);
//   2. Physick Gardens and Royal Physicians (`regen` discoveries) mend the realm's wounded;
//   3. the Informant Network (sd22) names one captain of another realm the realm can't see; the Arcane Observatory
//      (sd39) charts in full one province the realm hasn't mapped;
//   4. a Divine realm's hero fallen in the turn just resolved rises on the nearest consecrated ground the realm holds, spending
//      it; with none, the grace is lost for good; a soul an Undead realm's hero bound waits until its king falls, and
//      one slain on blighted land never rises; an Undead realm's king awaiting his rise rises at the barrow it holds
//      nearest where he fell (Lichdom);
//   5. the battlefields' graves rot (less on an Undead realm's ground; never under the Embalmers, nor in a barrow
//      province); then each barrow an Undead realm holds tops its graves up;
//   6. each mercenary band may retire, or moves on to a province around it;
//   7. the clean-up: the "driven from home" mark cleared, wanderers made whole, the save's repairs told (names, retired
//      discoveries, graves of the living), each realm noting the graves it can see, the dead seen this turn forgotten;
//   8. wandering heroes may drift to a province around them;
//   9. the turn's orders and scratch lists cleared, every province's list of heroes rebuilt from where each stands, and
//      a neutral guard with no companies, or standing in a realm's land, made a wanderer.
// It takes the turn's context (src/engine/turn/context.ts) and nothing else: it reads no value of the phase loop's. The
// body keeps resolveTurn's indent. Each line it writes is a fact (the-facts-the-new-turns-lines-record.ts), its words
// written in the views (the save check's line among them: its words begin "[Save check] ", which the balance matrix
// reads).

export function newTurnWarAcademyInformantsDivineResurrectionGravesMercenariesWanderersAndTheFinalReconcile(
  turnContext: TurnContext,
): void {
  const { G }: { readonly G: TheStateAsTheNewTurnClearsIt } = turnContext;
  // 7c3. sd08 War Academy: each company in each realm's founding capital, only while the realm holds it (R-560), may
  // train up a grade (the discoveries' registry's:
  // "turnEnd: a realm's discoveries promote the capital's armies", its chance or nothing)
  G.players.forEach((p, pi) => {
    const _waChance = theChanceARealmsDiscoveriesPromoteTheCapitalsArmies(G.players[pi]);
    if (_waChance === null) return;
    const homeId = homeProvinceIdFor(G, pi);
    const homeProv = homeId === null ? undefined : G.world.provinces[homeId];
    if (homeProv?.owner !== pi) return;
    const charsAtHome = G.characters.filter((c) => c.alive && c.player === pi && c.location === homeProv.id);
    const allArmies = charsAtHome.flatMap((c) => asItsGuardReadsIt(c.armies) ?? []);
    const tiers = QUALITY_TIERS.slice();
    // Skeletal armies never gain experience/quality tiers — the dead don't learn.
    const eligible = allArmies.filter((a) => !a._isSkeletal && tiers.indexOf(a.quality) < 4);
    if (eligible.length === 0) return;
    // Each eligible army independently has a chance (sd08 row, pct) to train up one tier this turn.
    let _waPromoted = 0;
    const _waPct = _waChance;
    eligible.forEach((army) => {
      if (kcRng() < _waPct) {
        const idx = tiers.indexOf(army.quality);
        army.quality = theGradeAbove(tiers, idx);
        _waPromoted++;
        emit(turnContext, {
          type: 'system',
          fact: {
            kind: 'the War Academy drills a company up a grade',
            unitName: army.unitName || null,
            unitType: army.type,
            provinceName: homeProv.name,
            quality: army.quality,
          },
          audience: { actor: pi, realms: [pi] },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        });
      }
    });
    if (_waPromoted === 0)
      emit(turnContext, {
        type: 'system',
        fact: { kind: "the War Academy's drills produce no promotion", provinceName: homeProv.name },
        audience: { actor: pi, realms: [pi] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      });
  });

  // 7c4. `regen` discoveries (sd65 Physick Gardens): every wounded living character of the realm
  // recovers a few HP at the end of the turn (the discoveries' registry's: "turnEnd: a realm's
  // discoveries heal the wounded", whether it holds any, then for each wounded hero, the king's effects for the king).
  G.players.forEach((p, pi) => {
    if (!doARealmsDiscoveriesHealTheWounded(G.players[pi])) return;
    G.characters.forEach((c: Character | null | undefined) => {
      if (!c || !c.alive || c.player !== pi || asItsGuardReadsIt(c.hp) == null) return;
      const mx = c.maxHp;
      if (c.hp >= mx) return;
      const theHero = { isHeTheKing: Boolean(asItsGuardReadsIt(c.isKing)) };
      const _rg = theHpARealmsDiscoveriesHealAWoundedHeroBy(G.players[pi], theHero);
      if (_rg <= 0) return;
      const h = Math.min(_rg, mx - c.hp);
      c.hp += h;
      // R-459: the line names the discoveries that mended him (Physick Gardens, Royal Physicians for the king)
      const causes = theDiscoveriesThatHealAWoundedHero(G.players[pi], theHero).map(
        (id) => DISC_BY_ID[id ?? '']?.name ?? id ?? '',
      );
      emit(turnContext, {
        type: 'system',
        fact: {
          kind: "a hero's wounds knit in the physick gardens",
          heroName: c.name,
          healed: h,
          hp: c.hp,
          maxHp: mx,
          causes,
        },
        audience: { actor: pi, realms: [pi] },
        hero: c.id,
        phase: 99,
      });
    });
  });

  // 7c5. sd22 Informant Network: reveal where one random hero of another realm, not an ally's, stands
  G.players.forEach((p, pi) => {
    // (the discoveries' registry's: "visibility: a realm's discoveries name an unseen captain")
    if (!doARealmsDiscoveriesNameAnUnseenCaptain(G.players[pi])) return;
    // Provinces the player can already see this turn: those they own, or that hold one of their
    // characters.
    const _seen = new Set<number>();
    G.world.provinces.forEach((pv, idx) => {
      if (pv.owner === pi) _seen.add(idx);
    });
    G.characters.forEach((c) => {
      if (c.alive && c.player === pi) _seen.add(c.location);
    });
    // R-119: the informants pass over a hero whose Invisibility held this turn (the counter has moved on: the turn
    // played is the one before). A hero of the realm's own stands in a province it sees, so none is among them.
    const theHeroesTheyMayName = G.characters.filter(
      (c) =>
        c.alive &&
        c.player !== null &&
        !c.isKing &&
        !areAllied(turnContext, pi, c.player) && // R-212: any realm's hero but an ally's
        !_seen.has(c.location) &&
        !isHiddenByInvisibilityFrom(turnContext, c, pi, G.turn - 1),
    );
    if (theHeroesTheyMayName.length === 0) {
      emit(turnContext, {
        type: 'system',
        fact: { kind: 'the informants surface no enemy captain unseen' },
        audience: { actor: pi, realms: [pi] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      });
      return;
    }
    const target = theOneThePickFell(theHeroesTheyMayName[Math.floor(kcRng() * theHeroesTheyMayName.length)]);
    const tProv = G.world.provinces[target.location];
    emit(turnContext, {
      type: 'system',
      fact: {
        kind: 'the Informant Network names where an unseen enemy captain was last',
        heroName: target.name,
        realmName: (target.player === null ? undefined : G.players[target.player])?.name,
        provinceName: (tProv?.name ?? '') || null,
      },
      audience: { actor: pi, realms: [pi] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
  });
  // The Arcane Observatory (sd39), a pass of its own. The line is filed (no charId) so it lands in the player's Realm
  // Events.
  G.players.forEach((p, pi) => {
    // (the discoveries' registry's: "visibility: a realm's discoveries chart a province")
    if (!doARealmsDiscoveriesChartAProvince(G.players[pi])) return;
    const _unseen = G.world.provinces.filter((pv) => ((pv.exploredBy?.[pi] ?? 0) || 0) < A_PROVINCES_FULL_MAP);
    if (_unseen.length === 0) {
      emit(turnContext, {
        type: 'explore',
        fact: { kind: 'the Arcane Observatory finds no uncharted province left' },
        audience: { actor: pi, realms: [pi] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: 99,
      });
      return;
    }
    const _pk = theOneThePickFell(_unseen[Math.floor(kcRng() * _unseen.length)]);
    _pk.exploredBy ??= {};
    _pk.exploredBy[pi] = A_PROVINCES_FULL_MAP;
    _pk.explored = A_PROVINCES_FULL_MAP;
    if (!Array.isArray(_pk.visitedBy)) _pk.visitedBy = [];
    emit(turnContext, {
      type: 'explore',
      fact: {
        kind: 'the Arcane Observatory charts a province in full',
        provinceName: _pk.name,
        terrain: _pk.terrain || null,
      },
      audience: { actor: pi, realms: [pi] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      province: _pk.id,
      phase: 99,
    });
  });

  // 7d. Divine realm resurrection — a fallen hero returns at the start of the next turn, as the king the divine
  // promised a return does (R-528). This step runs AFTER the turn counter advanced (§7 above), so when a hero dies
  // during turn N's resolution their grave carries killedOnTurn=N and G.turn is now N+1: he rises on this very pass,
  // ready for turn N+1's orders. A soul an Undead realm's hero bound waits until its king falls; freed, it returns as
  // if just fallen, and a king freed returns as a hero of his realm, not its king (the soul taken: R-345 to R-348).
  // The longest dead first.
  if (!asItsGuardReadsIt(G.heroGraveyard)) G.heroGraveyard = [];
  G.heroGraveyard
    .filter((g) => doesDivineGraceAwaitThisGrave(G, g))
    .sort((a, b) => (a.killedOnTurn || 0) - (b.killedOnTurn || 0))
    .forEach((grave) => {
      // its turns until the return and its share of health, from the row (a pure read: the filter took it, so it gives one)
      const theReturn = theReturnARealmsAlignmentGivesItsFallen(G.players[grave.player]?.alignment);
      if (theReturn === null) return;
      if (G.turn < theTurnDivineGraceReturnsHim(grave, theReturn)) return; // not yet due
      const hero = G.characters.find((h) => h.id === grave.id);
      // a living hero with a stale grave is not raised again
      if (!hero || hero.alive) return;
      const _wasKing = !!grave._monarch && !!hero._divineReturn; // Divine kings return the same way
      const _aFreedKing = !!grave._monarch && !_wasKing; // a freed king, his heir crowned meanwhile (R-348)
      // The fallen return ONLY to consecrated ground — the nearest consecrated province the realm
      // still owns, measured from where the body lies — and the return SPENDS that consecration.
      // With no holy ground the grace is lost for good: the body stays an ordinary grave (the
      // Resurrect spell can still reach it) and is never tried again.
      const playerP = G.players[grave.player];
      if (grave._divineLost) return;
      const homeProv = nearestConsecratedProv(G, grave.player, asItsGuardReadsIt(grave.location) ?? hero.location);
      if (!homeProv) {
        grave._divineLost = true;
        if (_wasKing) delete hero._divineReturn;
        emit(turnContext, {
          type: 'explore',
          fact: { kind: 'a Divine hero does not return with no consecrated ground held', heroName: hero.name },
          audience: { actor: grave.player, realms: [grave.player] },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        });
        return;
      }
      if (_wasKing) {
        hero.isKing = true;
        delete hero._divineReturn;
        if (playerP) delete playerP._resurrectableMonarchId;
      }
      if (_aFreedKing) {
        hero.isKing = false;
        if (playerP?._resurrectableMonarchId === hero.id) delete playerP._resurrectableMonarchId;
      }
      liftConsecratedGround(playerP, homeProv.id); // the return spends it (the marks' module)
      // Resurrect — strip armies and items (divine gift, not a free ride)
      hero.alive = true;
      hero.hp = Math.floor(hero.maxHp * theReturn.theShareOfHealth) || 8;
      hero.killedThisTurn = false;
      hero.armies = [];
      hero.items = [];
      hero.location = homeProv.id; // (the final reconcile lists him there)
      G.heroGraveyard = G.heroGraveyard.filter((g) => g.id !== grave.id);
      // Log to turn report
      emit(turnContext, {
        type: 'explore',
        fact: {
          kind: 'a Divine hero returns to life on the nearest consecrated ground',
          heroName: hero.name,
          wasKing: _wasKing,
          provinceName: homeProv.name,
          hp: hero.hp,
        },
        audience: {
          actor: grave.player,
          realms: [grave.player],
        }, // realm-private, never public (a maintainer's decision of 27 September 2026)
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: homeProv.id,
      });
    });

  // 7d-bis. Lichdom (R-342, R-343): an Undead king who fell rises at the barrow his realm holds nearest where he
  // fell (a tie: the first in the world's order), as Divine Grace returns a hero: at the row's share of his most health,
  // without companies or items, still king. Part one took the mark from a king whose realm holds no barrow.
  G.characters
    .filter((k) => k.isKing && !k.alive && k._lichReturn && k.player != null)
    .forEach((king) => {
      const pi = king.player;
      if (pi == null) return;
      const theRealm = G.players[pi];
      if (!theRealm || !doesAKingOfThisAlignmentRiseByLichdom(theRealm.alignment)) return;
      const grave = G.heroGraveyard.find((g) => g.id === king.id);
      if (G.turn < (grave?.killedOnTurn ?? 0) + theRiseLichdomGives().theTurnsUntilTheRise) return; // not yet due
      const whereHeFell = G.world.provinces[king.location];
      const theBarrow = theBarrowAKingRisesAt(
        G.world.provinces.filter((p) => p.owner === pi && doesAProvinceHoldABarrowARealmHasFound(p, pi)),
        (p) => (whereHeFell ? hexDistP(whereHeFell, p, G.world.cols) : 0),
      );
      if (!theBarrow) return; // (part one saw to it: none held, the heir is crowned)
      delete king._lichReturn;
      delete theRealm._resurrectableMonarchId;
      king.alive = true;
      king.hp = theHealthALichRisesWith(king.maxHp);
      king.killedThisTurn = false;
      king.armies = [];
      king.items = [];
      king.location = theBarrow.id; // (the final reconcile lists him there)
      G.heroGraveyard = G.heroGraveyard.filter((g) => g.id !== king.id);
      emit(turnContext, {
        type: 'explore',
        fact: {
          kind: 'an Undead king rises at a barrow',
          kingName: king.name,
          provinceName: theBarrow.name,
          hp: king.hp,
        },
        audience: { actor: pi, realms: [pi] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: theBarrow.id,
      });
    });

  // 7e. Battlefield grave pool decay — ~10% of remaining graves rot each turn, on every realm's land (an Undead
  // realm's too).
  G.world.provinces.forEach((p) => {
    if (!p.battleGraves || p.battleGraves.length === 0) return;
    // a barrow's graves never rot, whoever holds it (R-337)
    if (!doTheGravesOfAProvinceRot(p)) return;
    let decay = 0.1;
    // az08 Embalmers (the discoveries' registry's: "turnEnd: a realm's discoveries keep the graves",
    // the lowest rate)
    if (p.owner != null) decay = theRateARealmsDiscoveriesLetTheGravesRotAt(G.players[p.owner], decay);
    // (each grave rolls its die whatever the rate; at a rate of 0 none rots, not even on a die of 0: R-552)
    p.battleGraves = p.battleGraves.filter(() => {
      const die = kcRng();
      return decay <= 0 || die > decay;
    });
  });
  // ... and each barrow an Undead realm holds tops its graves up (R-336), told to its holder
  for (const told of theGravesOfTheBarrowsRefilled(G.world.provinces, G.players, kcRng, (p) =>
    doesAProvinceHoldABarrowARealmHasFound(p, p.owner),
  )) {
    const p = G.world.provinces[told.provinceId];
    if (!p) continue;
    emit(turnContext, {
      type: 'explore',
      fact: { kind: 'the barrow dead stir', provinceName: p.name, theGravesAdded: told.theGravesAdded },
      audience: { actor: told.realm, realms: [told.realm] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: p.id,
    });
  }

  // 7f. Mercenary army movement and retirement
  if (asItsGuardReadsIt(G.mercenaries) && G.mercenaries.length > 0) {
    const { cols, rows, provinces } = G.world;
    const offEven: TheStepsToTheHexesAround = [
      [-1, -1],
      [-1, 0],
      [0, -1],
      [0, 1],
      [1, -1],
      [1, 0],
    ];
    const offOdd: TheStepsToTheHexesAround = [
      [-1, 0],
      [-1, 1],
      [0, -1],
      [0, 1],
      [1, 0],
      [1, 1],
    ];
    // The bands come to the League: the held capitals that draw the land bands, in the realms' order
    const theCapitalsOfTheLeague = G.players.flatMap((r, pi) =>
      doesARealmsAlignmentDrawTheBandsToItsCapital(r.alignment) && provinces[r.homeProvinceId]?.owner === pi
        ? [r.homeProvinceId]
        : [],
    );
    // the realm that holds the province a band stood in reads in its Intelligence Reports where the band went (R-539)
    const theHolderIsTold = (itStoodIn: Province | undefined, fact: TheFactOfANewTurnsLine) => {
      if (itStoodIn?.owner == null) return;
      emit(turnContext, {
        type: 'system',
        fact,
        audience: { actor: itStoodIn.owner, realms: [itStoodIn.owner] },
        hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      });
    };
    G.mercenaries = G.mercenaries.filter((merc) => {
      const itStoodIn = provinces[merc.location];
      // 25% chance to retire, everywhere, a capital of the League too (R-390) (remove from game)
      if (kcRng() < 0.25) {
        emit(turnContext, {
          type: 'system',
          fact: {
            kind: 'a mercenary band retires and disperses',
            bandName: merc.unitName || merc.type,
            provinceName: (G.world.provinces[merc.location]?.name ?? '') || null,
          },
          audience: { actor: null, realms: [] },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        });
        if (itStoodIn)
          theHolderIsTold(itStoodIn, {
            kind: 'a mercenary band disbands in a province of the realm',
            bandName: merc.unitName || merc.type,
            provinceName: itStoodIn.name,
          });
        return false; // remove
      }
      // a land band steps toward the nearest capital of the League it can reach over land, and waits there (no die)
      const toTheLeague = merc.isSea
        ? null
        : theStepAMercenaryBandTakesTowardTheLeague(G.world, merc.location, theCapitalsOfTheLeague);
      const theWayOn = toTheLeague && provinces[toTheLeague.theProvince];
      const theCapital = toTheLeague && provinces[toTheLeague.theCapital];
      if (theWayOn && theCapital) {
        merc.location = theWayOn.id;
        if (itStoodIn && itStoodIn.id !== theWayOn.id)
          theHolderIsTold(itStoodIn, {
            kind: 'a mercenary band leaves a province of the realm',
            bandName: merc.unitName || merc.type,
            provinceName: itStoodIn.name,
            intoProvinceName: theWayOn.name,
          });
        emit(turnContext, {
          type: 'system',
          fact: {
            kind: 'a mercenary band makes for a capital of the League',
            bandName: merc.unitName || merc.type,
            provinceName: theWayOn.name,
            capitalName: theCapital.name,
          },
          audience: { actor: theCapital.owner ?? null, realms: [] },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        });
        return true;
      }
      // else (none to reach, or at sea) 100% chance to move to a random valid neighbouring province
      const p = provinces[merc.location];
      if (!p) return true;
      const offs = p.row % 2 === 0 ? offEven : offOdd;
      const neighbors = offs
        .map(([dr, dc]) => {
          const nr = p.row + dr;
          if (nr < 0 || nr >= rows) return null;
          const nc = (((p.col + dc) % cols) + cols) % cols;
          return provinces[nr * cols + nc];
        })
        .filter((n): n is Province => n != null && (merc.isSea ? n.terrain === 'sea' : n.terrain !== 'sea'));
      if (!neighbors.length) return true; // stuck, don't move
      const dest = theOneThePickFell(neighbors[Math.floor(kcRng() * neighbors.length)]);
      merc.location = dest.id;
      theHolderIsTold(p, {
        kind: 'a mercenary band leaves a province of the realm',
        bandName: merc.unitName || merc.type,
        provinceName: p.name,
        intoProvinceName: dest.name,
      });
      return true; // keep
    });
  }

  // Clear _justDefeated flag now that the turn is over
  G.characters
    .filter((c) => c._justDefeated)
    .forEach((c) => {
      delete c._justDefeated;
    });
  // a neutral hero who is now wandering (no longer a home-guarding _isNeutralGuard) recovers to
  // full HP. A guard driven from home limps away bloodied from the battle; by the time they take up
  // the wanderer's life again they are hale, and hire as a fresh, fully-healed commander.
  G.characters
    .filter((c) => c.player === null && c.alive && !c._isNeutralGuard)
    .forEach((c) => {
      c.hp = c.maxHp;
    });
  // (Per-turn battle flags are cleared AFTER the report loop — see below — so buildTurnReport and the
  // hadBattle map-marker derivation can still read which provinces saw fighting this turn.)
  // the turn-start ' (wandering)' name repair, which the save's upgrade counted (engine/saves/)
  const wanderingTagsTakenOff = turnContext.whatTheSavesUpgradeFound.heroesInARealmsServiceWhoseWanderingTagWasTakenOff;
  if (wanderingTagsTakenOff > 0) {
    emit(turnContext, {
      type: 'system',
      fact: { kind: "the heroes' wandering tags are corrected", heroes: wanderingTagsTakenOff },
      audience: { actor: null, realms: [] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
  }
  // the retired Sage discoveries the save's upgrade took (engine/saves/)
  const retiredSageDiscoveriesRemoved = turnContext.whatTheSavesUpgradeFound.retiredSageDiscoveriesRemoved;
  if (retiredSageDiscoveriesRemoved > 0) {
    emit(turnContext, {
      type: 'system',
      fact: {
        kind: 'retired Sage discoveries are removed from the realms',
        discoveries: retiredSageDiscoveriesRemoved,
      },
      audience: { actor: null, realms: [] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
  }
  // where the save differs from this build's schema (the save's check, engine/saves/): the turn ran on it as it was,
  // and the GM alone is told, with each place's path and kind, never a value (a maintainer's choice: tell now)
  const whereTheSaveDiffers = turnContext.whatTheSavesUpgradeFound.whereTheSaveDiffersFromThisBuildsSchema;
  if (whereTheSaveDiffers.length > 0) {
    emit(turnContext, {
      type: 'system',
      fact: { kind: "the save the turn loaded differs from this build's schema", places: [...whereTheSaveDiffers] },
      audience: { actor: null, realms: [] },
      hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
    });
  }
  // graveyard sweep — a grave whose character record is ALIVE is a doppelganger (dead in the
  // graveyard, alive in the realm). Purge it and say so in the GM log.
  if (Array.isArray(G.heroGraveyard) && G.heroGraveyard.length) {
    const _ghosts = G.heroGraveyard.filter((g) => {
      const ch = G.characters.find((x: Character | null | undefined) => x?.id === g.id);
      return ch?.alive === true;
    });
    if (_ghosts.length) {
      G.heroGraveyard = G.heroGraveyard.filter((g) => !_ghosts.includes(g));
      _ghosts.forEach((g) => {
        emit(turnContext, {
          type: 'system',
          fact: { kind: 'a stale grave of a living hero is removed', heroName: g.name },
          audience: { actor: null, realms: [] },
          hero: THE_HERO_WHOSE_ORDER_IS_RESOLVING,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        });
        G.players.forEach((p) => {
          if (p._resurrectableMonarchId === g.id) p._resurrectableMonarchId = null;
        });
      });
    }
  }
  // eyes on the ground count as knowledge. Any grave lying in a province a realm OWNS, or holds a
  // living character in, is added to that realm's permanent knownDeadHeroIds — so a corpse you can
  // see on your map stays a legal Resurrect target after you march on. Monarch graves are excluded:
  // they are borne home and gated separately (_resurrectableMonarchId).
  G.players.forEach((p, pi) => {
    const seeProv = new Set(G.world.provinces.filter((pv) => pv.owner === pi).map((pv) => pv.id));
    G.characters.forEach((c: Character | null | undefined) => {
      if (c?.alive && c.player === pi && asItsGuardReadsIt(c.location) != null) seeProv.add(c.location);
    });
    if (!Array.isArray(p.knownDeadHeroIds)) p.knownDeadHeroIds = [];
    const theKnownDead = p.knownDeadHeroIds;
    G.heroGraveyard.forEach((g: Grave | null | undefined) => {
      if (!g || g._monarch || asItsGuardReadsIt(g.location) == null) return;
      if (seeProv.has(g.location) && !theKnownDead.includes(g.id)) theKnownDead.push(g.id);
    });
  });
  // (the dead each realm saw this turn, seenDeadHeroIds, stay on the save: the Hierophant and the report read them after
  // this; the next turn's start forgets them, R-430)
  G.characters
    .filter((c) => c.player === null && c.alive && !c._isNeutralGuard)
    .forEach((c) => {
      if (kcRng() > 0.35) return;
      const p = G.world.provinces[c.location];
      if (!p) return;
      const { cols, rows, provinces } = G.world;
      const offsets: TheStepsToTheHexesAround =
        p.row % 2 === 0
          ? [
              [-1, -1],
              [-1, 0],
              [0, -1],
              [0, 1],
              [1, -1],
              [1, 0],
            ]
          : [
              [-1, 0],
              [-1, 1],
              [0, -1],
              [0, 1],
              [1, 0],
              [1, 1],
            ];
      const neighbors = offsets
        .map(([dr, dc]) => {
          const nr = p.row + dr;
          if (nr < 0 || nr >= rows) return null;
          const nc = (((p.col + dc) % cols) + cols) % cols;
          return provinces[nr * cols + nc];
        })
        .filter((n): n is Province => n != null && n.terrain !== 'sea');
      if (!neighbors.length) return;
      const dest = theOneThePickFell(neighbors[Math.floor(kcRng() * neighbors.length)]);
      // (the final reconcile takes him off the list of the province he left and lists him where he stands)
      c.location = dest.id;
      c.locationName = dest.name;
    });

  // Clear resolved orders from the saved state so they can never be re-applied next turn. Next
  // turn's runTurn rebuilds turnOrders from fresh submissions. Per-character encounter plans are
  // intentionally KEPT so a player's chosen combat plan carries over turn to turn until they change
  // it.
  G.turnOrders = {};
  delete G._resurrectedThisTurn;
  delete G._pendingResurrectOrders;
  delete G._pendingCharmOrders;
  delete G._pendingHireOrders;
  delete G._pendingSynthPlans; // per-turn scratch — never persist
  // Final reconcile before the state is persisted AND before reports are built. Steps 7-9 (Raise
  // Hero, Divine resurrection, wandering-hero drift) all relocate characters, and the turn report
  // reads province.characters for the map. Rebuilding here means what is saved, what is rendered
  // and where characters actually are can never disagree.
  reconcileProvinceCharacters(turnContext);
  normaliseStrandedGuards(G); // a guard whose last unit fell this turn, or whose land changed hands, reports as a wanderer
  // every hero's items put in order, as the save and the reports read them (a read of them writes nothing: activeItems)
  G.characters.forEach((c: Character | null | undefined) => {
    normaliseEquipment(c);
  });
}
