// THE PLANS A COMPUTER REALM'S HEROES HAVE WRITTEN, read phase by phase: which phases give way
// to a job, where a hero stands in each, and which heroes alone have nothing to do. The march (bots/movement.ts), the job
// of a hero alone and each alignment's own orders ask here, so "to spare" means one thing.
import { THE_HERO_ORDERS } from '../../content/the-hero-orders-their-keys-the-names-the-turn-reads-them-by-and-their-tiers.ts';
import { THE_STATES_TWO_REALMS_STAND_IN } from '../../content/the-relations-between-two-realms-the-three-states-a-pair-stands-in-and-the-treat-declaration.ts';
import { asItsGuardReadsIt } from '../rules-on-plain-values/a-guarded-value-read-as-it-is-and-a-skill-held-above-nothing.ts';
import { isAHeroHeldCaptive } from '../rules-on-plain-values/ransom-who-may-be-taken-captive-and-the-province-nearest-a-realms-home.ts';
import { THE_ORDERS_A_HERO_GIVES_IN_A_SEASON } from '../rules-on-plain-values/the-orders-a-hero-gives-in-a-season-and-the-hit-points-he-has-when-his-maximum-is-not-written.ts';
import type { PhaseOrder } from '../../schemas/orders-a-realm-submits.ts';
import type { Character } from '../../schemas/saved-game-state.ts';
import { botBelievedOwner, botRelationRaw, botTheProvinceOnTheMap } from './intel.ts';
import { botOrderLocs } from './missions.ts';
import { botIsTeach, botMoveOrder, botPathDirs, botRoles } from './strategy.ts';
import type { TheInputAComputerRealmPlansFrom } from './the-input-a-computer-realm-plans-from-its-view-its-realm-its-heroes-and-its-door.ts';

/** A phase of a plan: an order, or a gap. */
export type APhase = PhaseOrder | null | undefined;

export const leadsNoCompanies = (c: Character): boolean => (asItsGuardReadsIt(c.armies) ?? []).length === 0;
export const isADefend = (o: APhase): boolean => !o || o.action === THE_HERO_ORDERS.defend.key;
/** A wait that is itself the job: a watch, or lying in wait. */
export const isAWait = (o: APhase): boolean =>
  o?.action === THE_HERO_ORDERS.defend.key && /^(Watch|Lie )/.test(o.desc || '');
const isAPractice = (o: APhase): boolean => o?.action === THE_HERO_ORDERS.practice.key;
/** A phase that gives way to a job: none, a plain Defend, or a practice that teaches nobody. */
export const isToSpare = (o: APhase): boolean => (isADefend(o) && !isAWait(o)) || (isAPractice(o) && !botIsTeach(o));
/** A phase that gives way to an order of his realm's alignment: one to spare, or an exploring or a researching. */
export const givesWayToHisRealmsOwnOrder = (o: APhase): boolean =>
  isToSpare(o) || o?.action === THE_HERO_ORDERS.explore.key || o?.action === THE_HERO_ORDERS.research.key;
export const isAMove = (o: APhase): boolean => o?.action === THE_HERO_ORDERS.move.key;

/** A step of a hero alone to land that raises companies, with nothing to do there but wait (the march's last resort). */
export const isAWalkToMuster = (o: APhase): boolean => isAMove(o) && (o?.desc ?? '').startsWith('March to muster at ');
/** The rest of a hero's plan once he stays where he stands: no step of it left. */
export const withNoStep = (plan: readonly APhase[]): APhase[] => plan.map((o) => (isAMove(o) ? null : o));

/** A hero's plan as it stands, a gap in each phase not written. */
export function thePlanOfAHero(input: TheInputAComputerRealmPlansFrom, c: Character): APhase[] {
  const orders: readonly APhase[] = input.door.theOrdersOf(c.id) ?? [];
  return Array.from({ length: THE_ORDERS_A_HERO_GIVES_IN_A_SEASON }, (_, p) => orders[p]);
}
export function writeThePlanOfAHero(
  input: TheInputAComputerRealmPlansFrom,
  c: Character,
  plan: readonly APhase[],
): void {
  input.door.writeTheOrdersOf(
    c.id,
    plan.slice(0, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON).map((o) => o ?? null),
  );
}
/** The realm's living heroes who may be given orders: no heir, no captive. */
export const theHeroesItOrders = (input: TheInputAComputerRealmPlansFrom): Character[] =>
  input.heroes().filter((c) => c.alive && c.player === input.seat && !c._isHeir && !isAHeroHeldCaptive(c));

/** A march into land another holds, or nobody: who marches, in which phase, from where, the land, and the realm
 *  that holds it. */
interface AMarchIntoLand {
  readonly c: Character;
  readonly p: number;
  readonly was: number;
  readonly at: number;
  readonly from: number | null;
}
/** The land its hosts march into this turn, as their plans stand: none's, or a realm's it is at war with. */
export function theLandItsHostsMarchInto(input: TheInputAComputerRealmPlansFrom): AMarchIntoLand[] {
  return theHeroesItOrders(input)
    .filter((c) => !leadsNoCompanies(c))
    .flatMap((c) => {
      // where the last phase leaves him too: he may march in it
      const places = botOrderLocs(input, c, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON + 1);
      return places.flatMap((at, i) => {
        const was = places[i - 1];
        const land = at == null || was === at ? null : botTheProvinceOnTheMap(input, at);
        if (!land || was == null || input.view().sight.owned.has(land.id)) return [];
        const from = botBelievedOwner(input, land) ?? null;
        const taken = from === null || botRelationRaw(input, input.seat, from) === THE_STATES_TWO_REALMS_STAND_IN.atWar;
        return taken && from !== input.seat ? [{ c, p: i - 1, was, at: land.id, from }] : [];
      });
    });
}

/** The plans of a hero and of all who march with him, each a phase later: those who enter the land he enters, in the same
 *  phase (hosts that attack together, which the turn joins only in one phase) or the next (his companion). The last phase
 *  of each comes first (or in the phase given, the orders before it left as they are), or is left out of his own where it
 *  is a step. Null where a plan has no phase that gives way. */
export function theirPlansAPhaseLater(
  input: TheInputAComputerRealmPlansFrom,
  he: Character,
  from = 0,
): { readonly c: Character; readonly was: APhase[]; readonly later: APhase[] }[] | null {
  const theLandEntered = (c: Character): (readonly [number, number])[] => {
    const places = botOrderLocs(input, c, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON + 1);
    return places.flatMap((at, i) => (i > 0 && at !== null && at !== places[i - 1] ? [[at, i] as const] : []));
  };
  const his = new Map(theLandEntered(he));
  const isWithHim = (c: Character) =>
    theLandEntered(c).some(([at, i]) => [i, i - 1].includes(his.get(at) ?? Number.NaN));
  const theMarch = [he, ...theHeroesItOrders(input).filter((c) => c.id !== he.id && isWithHim(c))];
  const thePlans = theMarch.flatMap((c) => {
    const was = thePlanOfAHero(input, c);
    const theLast = was.at(-1);
    const itIsHisStep = c === he && isAMove(theLast);
    if (!givesWayToHisRealmsOwnOrder(theLast) && !itIsHisStep) return [];
    return [{ c, was, later: [...was.slice(0, from), itIsHisStep ? null : theLast, ...was.slice(from, -1)] }];
  });
  return thePlans.length === theMarch.length ? thePlans : null;
}

/** The realm's heroes with no companies and nothing to do this turn: not the king, nor a defender, nor one about to be
 *  handed companies, nor a spy or a thief, each phase of his plan giving way to an order of his realm's alignment. */
export function theHeroesAloneWithNothingToDo(input: TheInputAComputerRealmPlansFrom): Character[] {
  const theHeroes = theHeroesItOrders(input);
  const { defenders, leaders } = botRoles(input);
  const handedCompanies = new Set(
    theHeroes.flatMap((x) =>
      thePlanOfAHero(input, x).flatMap((o) => (o?.action === THE_HERO_ORDERS.leave_army.key ? [o.extra] : [])),
    ),
  );
  return theHeroes.filter(
    (c) =>
      !c.isKing &&
      leadsNoCompanies(c) &&
      !defenders.includes(c.id) &&
      !leaders.includes(c.id) &&
      !handedCompanies.has(String(c.id)) &&
      c._botRole !== 'spy' &&
      c._botRole !== 'thief' &&
      thePlanOfAHero(input, c).every((o) => givesWayToHisRealmsOwnOrder(o) || isAWalkToMuster(o)),
  );
}

/** The steps of a hero alone to a province, none when he stands there, or null when he can't reach it with a phase
 *  left to act in. */
export function theWayOfAHeroAlone(
  input: TheInputAComputerRealmPlansFrom,
  from: number,
  to: number,
  desc: string,
): PhaseOrder[] | null {
  if (from === to) return [];
  const start = botTheProvinceOnTheMap(input, from);
  if (!start) return null;
  const path = botPathDirs(input, input.seat, start, to, THE_ORDERS_A_HERO_GIVES_IN_A_SEASON - 1, true) ?? [];
  const steps = path.flatMap((d) => (d === undefined ? [] : [botMoveOrder(d, desc)]));
  return steps.length ? steps : null;
}
