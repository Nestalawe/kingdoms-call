// THE TERROR AN EVIL REALM'S LONE HEROES LAY (B-50r, R-426, the maintainer's answer of 17 December 2026). Every hero of a
// computer Evil realm who leads no companies and has no other job walks to the nearest land of a realm at war with his that
// its view shows without Terror, else of any realm not its ally, lays Terror there (Spread Dread), and goes on to the next
// while he has phases left. No two heroes choose the same province, and none walks into one where a hero or a host of
// another realm is seen. The lone heroes' pass (theHeroesAloneAreGivenAJob) asks it, after the casting for a host and
// before the way home from a rival's land.
import { THE_ALIGNMENT_ORDERS } from '../../content/alignment-abilities-their-keys-names-numbers-and-words.ts';
import { THE_HERO_ORDERS } from '../../content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { aRealmOfThisCreedMayGiveTheAlignmentOrder } from '../rules-on-plain-values/the-alignment-orders-the-names-the-form-writes-and-who-may-give-each.ts';
import { THE_ORDERS_A_HERO_GIVES_IN_A_SEASON } from '../rules-on-plain-values/the-orders-a-hero-gives-in-a-season-and-the-hit-points-he-has-when-his-maximum-is-not-written.ts';
import type { PhaseOrder } from '../../schemas/orders-a-realm-submits.ts';
import type { Character } from '../../schemas/saved-game-state.ts';
import { botBelievedOwner, botRelationRaw, botTheProvinceOnTheMap, botVisibleCharsIn } from './intel.ts';
import { botOrderLocs } from './missions.ts';
import { botPathAny } from './spellcraft.ts';
import { botMoveOrder, botRoles } from './strategy.ts';
import { theNameOfTheSpell } from './the-name-of-a-spell-by-its-slug.ts';
import {
  givesWayToHisRealmsOwnOrder,
  isAWalkToMuster,
  theHeroesItOrders,
  thePlanOfAHero,
  type APhase,
} from './the-plans-a-realms-heroes-have-written-read-phase-by-phase.ts';
import { THE_WEIGHTS_OF_THE_SEAT_IN_PLAY } from './the-weights-each-bot-realms-seat-plays-read-live-the-newest-when-no-seat-is-set.ts';
import type { TheInputAComputerRealmPlansFrom } from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

const DREAD = THE_ALIGNMENT_ORDERS['spread-dread'];
const laysTerror = (o: APhase): boolean => o?.action === DREAD.key;

/** The provinces the realm's other heroes lay Terror in this turn, as their plans stand. */
const theLandTheOthersDread = (input: TheInputAComputerRealmPlansFrom, c: Character): Set<number> =>
  new Set(
    theHeroesItOrders(input).flatMap((x) => {
      if (x.id === c.id) return [];
      const places = botOrderLocs(input, x);
      return thePlanOfAHero(input, x).flatMap((o, p) => (laysTerror(o) ? [places[p] ?? x.location] : []));
    }),
  );

/** The steps of a hero alone across any realm's land, none where he stands: no guard engages a hero with no companies. */
const theWayAcrossAnyLand = (input: TheInputAComputerRealmPlansFrom, from: number, to: number, theMost: number) =>
  from === to ? [] : theMost > 0 ? botPathAny(input, botTheProvinceOnTheMap(input, from), to, theMost) : null;
/** A Bless on a province of his own realm: what a hero with White magic casts when he has nothing to do. */
const isABless = (o: APhase): boolean =>
  o?.action === THE_HERO_ORDERS.cast_spell.key && o.target === theNameOfTheSpell('bless-province');

/** The round of a hero alone whose plan (given) holds no other job: each walk and the Terror he lays at its end, in the
 *  order he goes; none for a hero of another creed, or where no land is in reach. */
export function theRoundOfTerrorOfAHeroAlone(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  plan: readonly APhase[],
): PhaseOrder[] {
  if (!aRealmOfThisCreedMayGiveTheAlignmentOrder(DREAD, input.realm()?.alignment)) return [];
  const leadsAHostSoon = botRoles(input).leaders.includes(c.id); // his walk to raise it is a job
  const isFree = (o: APhase) =>
    givesWayToHisRealmsOwnOrder(o) || laysTerror(o) || isABless(o) || (!leadsAHostSoon && isAWalkToMuster(o));
  if (!plan.every(isFree)) return [];
  const theMostSteps = THE_WEIGHTS_OF_THE_SEAT_IN_PLAY.creedOrders.theProvincesAwayALoneHeroGoesToLayTerror;
  const taken = theLandTheOthersDread(input, c);
  /** The land free of Terror another realm, not an ally, holds, and whether that realm is at war with his. */
  const theLand = input.view().provinces.flatMap((p) => {
    const X = p.terrain === 'sea' || taken.has(p.id) ? null : botTheProvinceOnTheMap(input, p.id);
    const theHolder = X && botBelievedOwner(input, X);
    if (!X || theHolder == null || theHolder === input.seat || (p.terror?._terrorStacks ?? 0) > 0) return [];
    const theState = botRelationRaw(input, input.seat, theHolder);
    const isSomeoneThere = botVisibleCharsIn(input, input.seat, X).some((x) => x.player !== input.seat);
    if (theState === THE_STATES_TWO_REALMS_STAND_IN.allied || isSomeoneThere) return [];
    return [{ id: p.id, name: p.name ?? '', atWar: theState === THE_STATES_TWO_REALMS_STAND_IN.atWar }];
  });
  const round: PhaseOrder[] = [];
  let at: number = c.location;
  for (;;) {
    const left = THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - round.length;
    const [next] = theLand
      .flatMap((X) => {
        const way = taken.has(X.id) ? null : theWayAcrossAnyLand(input, at, X.id, Math.min(left - 1, theMostSteps));
        return way ? [{ X, way: way.map((d) => botMoveOrder(d, 'To lay Terror in ' + X.name)) }] : [];
      })
      .sort((a, b) => Number(b.X.atWar) - Number(a.X.atWar) || a.way.length - b.way.length || a.X.id - b.X.id);
    if (!next) return round;
    round.push(...next.way, { action: DREAD.key, target: '', extra: '', desc: DREAD.name + ' in ' + next.X.name });
    taken.add(next.X.id);
    at = next.X.id;
  }
}
