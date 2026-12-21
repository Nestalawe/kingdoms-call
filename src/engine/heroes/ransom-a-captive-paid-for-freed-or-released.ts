// ── RANSOM: A CAPTIVE PAID FOR, FREED OR RELEASED (B-09l item 5, R-405, R-407, R-408) ────
// A captive's realm may pay his ransom in the three turns after the turn he was taken (R-407): the Pay the Ransom realm
// order, sent with its turn's orders (`payRansoms`, his id), settles at the turn's start, before the first phase. Its
// price, 1g for each trained skill level he holds, goes from his realm's treasury to his captor's realm; he stands in
// his realm's home province (its province nearest it over land when it no longer holds it: R-408), free, and gives
// orders from the next turn. Short of gold, or out of the turns, nothing is paid, with a line. Unpaid at the end of the
// third turn after his capture, he is released where he stands, a wandering hero anyone may hire, as Release Hero
// releases one. If his captor dies, is taken himself, or his realm falls, he is freed, unpaid, and goes home as a
// ransomed hero does; if his own realm falls, he is released where he stands (R-405). The price, the turns and the
// province nearest are the rules on plain values'
// (rules-on-plain-values/ransom-who-may-be-taken-captive-and-the-province-nearest-a-realms-home.ts).
import { KC_A_HEROS_WAGE_IN_SERVICE } from '../../content/kingdoms-call-data.ts';
import { homeProvinceIdFor } from '../grand-design.ts';
import { noteServedRealm } from './charms-and-neutrals.ts';
import { theWageOfAHeroInService } from '../rules-on-plain-values/alignments-and-a-wandering-heros-hire-wage.ts';
import {
  isAHeroHeldCaptive,
  mayACaptivesRealmPayHisRansomInTheTurn,
  theProvinceOfARealmNearestOverLand,
  theRansomOfACaptive,
  wasACaptiveLeftUnpaidTooLong,
} from '../rules-on-plain-values/ransom-who-may-be-taken-captive-and-the-province-nearest-a-realms-home.ts';
import { getNeighborsP } from '../world/map-helpers.ts';
import { emit, THE_PHASE_THE_LINE_IS_WRITTEN_IN } from '../turn/events-and-their-audiences.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import type { Character } from '../../schemas/saved-game-state.ts';
import type { TurnContext } from '../turn/context.ts';

/** Whether a realm has fallen (R-405): out of the game (eliminated), not a realm left with no land for a phase. */
function hasTheRealmFallen(turnContext: TurnContext, realm: number): boolean {
  const it = turnContext.G.players[realm];
  return !it || it._eliminated === true;
}

/** The realm a captor serves for good: his own, while a charm holds him for the turn (it lends him, he hasn't left). */
function theRealmACaptorServesForGood(captor: Character): number | null {
  return captor._charmTempControl === true && captor._charmOriginalPlayer != null
    ? captor._charmOriginalPlayer
    : captor.player;
}

/** The province a freed or ransomed hero goes to: his realm's home province, or, when it no longer holds it, its
 *  province nearest it over land (R-408); none when it holds no land. */
export function whereAFreedCaptiveGoes(turnContext: TurnContext, realm: number): number | null {
  const { G } = turnContext;
  const home = homeProvinceIdFor(G, realm);
  const isTheRealms = (id: number) => G.world.provinces[id]?.owner === realm && G.world.provinces[id].terrain !== 'sea';
  if (home == null) return (asItsGuardReadsIt(G.players[realm]?.provinces) ?? []).find(isTheRealms) ?? null;
  return theProvinceOfARealmNearestOverLand(home, isTheRealms, (id) => {
    const p = G.world.provinces[id];
    return p
      ? getNeighborsP(p, G.world.cols, G.world.rows, G.world.provinces)
          .filter((n) => n.terrain !== 'sea')
          .map((n) => n.id)
      : [];
  });
}

/** A captive goes home free (ransomed or freed): his captivity cleared, standing in the province his realm's home gives
 *  (R-408), no orders left this turn (he gives orders from the next). */
function aCaptiveGoesHome(turnContext: TurnContext, captive: Character, there: number): void {
  const { G } = turnContext;
  const province = G.world.provinces[there];
  if (!province) return;
  delete captive.captive;
  captive.location = province.id;
  captive.locationName = province.name;
  const hisOrders = G.turnOrders[String(captive.id)];
  if (hisOrders) hisOrders.fill(null);
}

/** Where a captive is released (R-405, R-407): where he stands; with his captor at sea, ashore on the land nearest him
 *  over the sea (the map's neighbours, the nearest ring, ties to the lowest id). */
function whereACaptiveIsReleased(turnContext: TurnContext, captive: Character): number {
  const { G } = turnContext;
  const here = G.world.provinces[captive.location];
  if (here?.terrain !== 'sea') return captive.location;
  const theShore = theProvinceOfARealmNearestOverLand(
    here.id,
    (id) => (G.world.provinces[id]?.terrain ?? 'sea') !== 'sea',
    (id) => {
      const p = G.world.provinces[id];
      return p?.terrain === 'sea'
        ? getNeighborsP(p, G.world.cols, G.world.rows, G.world.provinces).map((n) => n.id)
        : [];
    },
  );
  return theShore ?? captive.location;
}

/** A captive released where he stands (ashore when at sea), a wandering hero anyone may hire (Release Hero's way): he
 *  leaves his realm's service and its list, his wage is a wanderer's. */
function aCaptiveIsReleasedWhereHeStands(turnContext: TurnContext, captive: Character): void {
  const { G } = turnContext;
  const there = G.world.provinces[whereACaptiveIsReleased(turnContext, captive)];
  if (there) {
    captive.location = there.id;
    captive.locationName = there.name;
  }
  const hisRealm = captive.player;
  const itsRecord = hisRealm == null ? undefined : G.players[hisRealm];
  if (itsRecord) itsRecord.heroes = (asItsGuardReadsIt(itsRecord.heroes) ?? []).filter((id) => id !== captive.id);
  noteServedRealm(captive, hisRealm);
  delete captive.captive;
  captive.player = null;
  captive._isNeutralGuard = false;
  delete captive._isHeir;
  delete captive.hiredInPhase;
  captive._releasedTurn = G.turn;
  if (hisRealm != null) captive._releasedBy = hisRealm;
  delete captive._hireAlignWage;
  delete captive._paysDoubleTo; // the double wage of a realm that slew him ends with his service to it (R-486)
  captive.pay = theWageOfAHeroInService(KC_A_HEROS_WAGE_IN_SERVICE.theAllegianceOfAHeroNeverHired, captive);
}

/** The audience of a ransom's line: his realm and his captor's. */
const bothRealms = (captive: Character) => {
  const realms = [captive.player, captive.captive?.realm ?? null].filter((x) => x != null);
  return { actor: captive.player, realms };
};

/** The ransoms each realm sent with its orders (the Pay the Ransom order: its captives' ids), settled at the turn's
 *  start, before the first phase (R-407): each paid when the hero is its own and held, the turn is one of the three after
 *  his capture, and its treasury holds the price, which goes to his captor's realm; he stands at home (R-408). */
export function theRansomsArePaidAtTheTurnsStart(turnContext: TurnContext): void {
  const { G, ransomsToPay } = turnContext;
  theCaptivesWhoseCaptorOrRealmFellAreFreed(turnContext);
  for (const [realm, ids] of ransomsToPay) {
    const payer = G.players[realm];
    for (const id of ids) {
      const captive = G.characters.find((c) => c.id === id);
      if (!payer || !captive?.alive || captive.player !== realm || !isAHeroHeldCaptive(captive)) continue;
      const held = captive.captive;
      if (!held) continue;
      const price = theRansomOfACaptive(captive.skills);
      const there = whereAFreedCaptiveGoes(turnContext, realm);
      if (!mayACaptivesRealmPayHisRansomInTheTurn(held.turn, G.turn) || there == null) continue;
      if ((payer.gold || 0) < price) {
        emit(turnContext, {
          type: 'system',
          fact: { kind: "a realm cannot pay a captive's ransom", heroName: captive.name, price },
          audience: { actor: realm, realms: [realm] },
          hero: captive.id,
          phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        });
        continue;
      }
      payer.gold = (payer.gold || 0) - price;
      const captorsRealm = G.players[held.realm];
      if (captorsRealm) captorsRealm.gold = (captorsRealm.gold || 0) + price;
      aCaptiveGoesHome(turnContext, captive, there);
      emit(turnContext, {
        type: 'system',
        fact: {
          kind: "a captive's ransom is paid",
          heroName: captive.name,
          price,
          realmName: payer.name,
          captorRealmName: captorsRealm?.name ?? '',
          provinceName: G.world.provinces[there]?.name ?? '',
        },
        audience: bothRealms(captive),
        hero: captive.id,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
        province: there,
      });
    }
  }
}

/** Each captive whose captor died, is himself held, or whose realm fell, is freed and goes home, unpaid; one whose own
 *  realm fell is released where he stands (R-405). Asked at each phase's end and at the turn's start. */
export function theCaptivesWhoseCaptorOrRealmFellAreFreed(turnContext: TurnContext): void {
  const { G } = turnContext;
  for (const c of asItsGuardReadsIt(G.characters) ?? []) {
    if (!c.alive || !c.captive || c.player == null) continue;
    const held = c.captive;
    if (hasTheRealmFallen(turnContext, c.player)) {
      emit(turnContext, {
        type: 'system',
        fact: {
          kind: 'a captive whose realm fell is released',
          heroName: c.name,
          provinceName: G.world.provinces[whereACaptiveIsReleased(turnContext, c)]?.name ?? '',
        },
        audience: { actor: held.realm, realms: [held.realm] },
        hero: c.id,
        phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      });
      aCaptiveIsReleasedWhereHeStands(turnContext, c);
      continue;
    }
    const captor = G.characters.find((x) => x.id === held.captor);
    // he left his realm for good (released, deserted unpaid): a charm that holds him for the turn is no leaving
    const theCaptorFell =
      !captor?.alive || isAHeroHeldCaptive(captor) || theRealmACaptorServesForGood(captor) !== held.realm;
    if (!theCaptorFell && !hasTheRealmFallen(turnContext, held.realm)) continue;
    const there = whereAFreedCaptiveGoes(turnContext, c.player);
    if (there == null) continue;
    emit(turnContext, {
      type: 'system',
      fact: {
        kind: 'a captive is freed when his captor falls',
        heroName: c.name,
        provinceName: G.world.provinces[there]?.name ?? '',
      },
      audience: bothRealms(c),
      hero: c.id,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: there,
    });
    aCaptiveGoesHome(turnContext, c, there);
  }
}

/** At the turn's end: each captive left unpaid through the third turn after his capture is released where he stands, a
 *  wandering hero anyone may hire (R-407). */
export function theUnpaidCaptivesAreReleasedAtTheTurnsEnd(turnContext: TurnContext): void {
  const { G } = turnContext;
  for (const c of asItsGuardReadsIt(G.characters) ?? []) {
    if (!c.alive || !c.captive || !wasACaptiveLeftUnpaidTooLong(c.captive.turn, G.turn)) continue;
    emit(turnContext, {
      type: 'system',
      fact: {
        kind: 'an unransomed captive is released',
        heroName: c.name,
        provinceName: G.world.provinces[whereACaptiveIsReleased(turnContext, c)]?.name ?? '',
      },
      audience: bothRealms(c),
      hero: c.id,
      phase: THE_PHASE_THE_LINE_IS_WRITTEN_IN,
      province: whereACaptiveIsReleased(turnContext, c),
    });
    aCaptiveIsReleasedWhereHeStands(turnContext, c);
  }
}
